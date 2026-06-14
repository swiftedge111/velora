import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { Prisma } from "../generated/prisma/client";
import { HttpError } from "../middleware/error";
import { generateUniqueTrackingNumber } from "../lib/tracking";
import {
  serializeForAdmin,
  sortEventsDesc,
  PackageWithEvents,
} from "../serializers";
import { getStatusInfo } from "../statusCatalog";
import { notifyPackageRegistered, notifyStatusChange } from "../email/service";

// Events come back newest-first so events[0] is the current stage.
const eventsInclude = {
  events: { orderBy: [{ occurredAt: "desc" }, { createdAt: "desc" }] },
} satisfies Prisma.PackageInclude;

function toDate(value: string | undefined): Date | undefined {
  if (value === undefined || value.trim() === "") return undefined;
  const d = new Date(value);
  if (isNaN(d.getTime())) throw new HttpError(400, "Invalid date value provided.");
  return d;
}

function nullable(value: string | undefined): string | null {
  const v = (value ?? "").trim();
  return v === "" ? null : v;
}

// ─────────────────────────── Validation ───────────────────────────

const createSchema = z.object({
  senderName: z.string().trim().min(1, "Sender name is required"),
  senderEmail: z.string().trim().email("Valid sender email is required"),
  senderPhone: z.string().trim().optional(),
  senderAddress: z.string().trim().min(1, "Sender address is required"),
  senderCity: z.string().trim().min(1, "Sender city is required"),
  senderCountry: z.string().trim().min(1, "Sender country is required"),

  recipientName: z.string().trim().min(1, "Recipient name is required"),
  recipientEmail: z.string().trim().email("Valid recipient email is required"),
  recipientPhone: z.string().trim().optional(),
  recipientAddress: z.string().trim().min(1, "Recipient address is required"),
  recipientCity: z.string().trim().min(1, "Recipient city is required"),
  recipientCountry: z.string().trim().min(1, "Recipient country is required"),

  category: z.string().trim().min(1, "Category is required"),
  customCategory: z.string().trim().optional(),
  description: z.string().trim().min(1, "Description is required"),
  weight: z.string().trim().optional(),
  dimensions: z.string().trim().optional(),
  declaredValue: z.coerce.number().min(0).optional().default(0),
  estimatedDelivery: z.string().trim().optional(),

  senderNote: z.string().trim().optional(),
  adminComment: z.string().trim().optional(),
  internalNote: z.string().trim().optional(),

  initialStatus: z.string().trim().min(1).optional().default("Registered"),
  initialNote: z.string().trim().optional(),
  initialLocation: z.string().trim().optional(),
  initialOccurredAt: z.string().trim().optional(),

  notify: z.boolean().optional().default(true),
});

const updateSchema = z.object({
  senderName: z.string().trim().min(1).optional(),
  senderEmail: z.string().trim().email().optional(),
  senderPhone: z.string().trim().optional(),
  senderAddress: z.string().trim().min(1).optional(),
  senderCity: z.string().trim().min(1).optional(),
  senderCountry: z.string().trim().min(1).optional(),

  recipientName: z.string().trim().min(1).optional(),
  recipientEmail: z.string().trim().email().optional(),
  recipientPhone: z.string().trim().optional(),
  recipientAddress: z.string().trim().min(1).optional(),
  recipientCity: z.string().trim().min(1).optional(),
  recipientCountry: z.string().trim().min(1).optional(),

  category: z.string().trim().min(1).optional(),
  customCategory: z.string().trim().optional(),
  description: z.string().trim().min(1).optional(),
  weight: z.string().trim().optional(),
  dimensions: z.string().trim().optional(),
  declaredValue: z.coerce.number().min(0).optional(),
  estimatedDelivery: z.string().trim().optional(),

  senderNote: z.string().trim().optional(),
  adminComment: z.string().trim().optional(),
  internalNote: z.string().trim().optional(),
});

const eventSchema = z.object({
  status: z.string().trim().min(1, "Status is required"),
  note: z.string().trim().optional(),
  location: z.string().trim().optional(),
  occurredAt: z.string().trim().optional(),
  notify: z.boolean().optional().default(true),
});

const eventUpdateSchema = z.object({
  status: z.string().trim().min(1).optional(),
  note: z.string().trim().optional(),
  location: z.string().trim().optional(),
  occurredAt: z.string().trim().optional(),
});

function firstError(error: z.ZodError): string {
  return error.issues[0]?.message || "Invalid input";
}

// ─────────────────────────── Handlers ───────────────────────────

export async function listPackages(req: Request, res: Response, next: NextFunction) {
  try {
    const search = (req.query.search as string | undefined)?.trim();
    const statusFilter = (req.query.status as string | undefined)?.trim();

    const where = search
      ? {
          OR: [
            { trackingNumber: { contains: search, mode: "insensitive" as const } },
            { senderName: { contains: search, mode: "insensitive" as const } },
            { recipientName: { contains: search, mode: "insensitive" as const } },
          ],
        }
      : {};

    const packages = await prisma.package.findMany({
      where,
      include: eventsInclude,
      orderBy: { createdAt: "desc" },
    });

    let serialized = (packages as unknown as PackageWithEvents[]).map(serializeForAdmin);

    if (statusFilter && statusFilter !== "all") {
      serialized = serialized.filter((p) => p.currentStatus?.key === statusFilter);
    }

    res.json({ packages: serialized });
  } catch (err) {
    next(err);
  }
}

export async function getPackage(req: Request, res: Response, next: NextFunction) {
  try {
    const pkg = await prisma.package.findUnique({
      where: { id: (req.params.id as string) },
      include: eventsInclude,
    });
    if (!pkg) throw new HttpError(404, "Package not found.");
    res.json({ package: serializeForAdmin(pkg as unknown as PackageWithEvents) });
  } catch (err) {
    next(err);
  }
}

export async function createPackage(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = createSchema.safeParse(req.body);
    if (!parsed.success) throw new HttpError(400, firstError(parsed.error));
    const d = parsed.data;

    if (d.category === "Other" && !(d.customCategory && d.customCategory.trim())) {
      throw new HttpError(400, "Please type the product name for the 'Other' category.");
    }

    const trackingNumber = await generateUniqueTrackingNumber();

    const pkg = await prisma.package.create({
      data: {
        trackingNumber,
        senderName: d.senderName,
        senderEmail: d.senderEmail,
        senderPhone: nullable(d.senderPhone),
        senderAddress: d.senderAddress,
        senderCity: d.senderCity,
        senderCountry: d.senderCountry,
        recipientName: d.recipientName,
        recipientEmail: d.recipientEmail,
        recipientPhone: nullable(d.recipientPhone),
        recipientAddress: d.recipientAddress,
        recipientCity: d.recipientCity,
        recipientCountry: d.recipientCountry,
        category: d.category,
        customCategory: nullable(d.customCategory),
        description: d.description,
        weight: nullable(d.weight),
        dimensions: nullable(d.dimensions),
        declaredValue: d.declaredValue,
        estimatedDelivery: toDate(d.estimatedDelivery) ?? null,
        senderNote: nullable(d.senderNote),
        adminComment: nullable(d.adminComment),
        internalNote: nullable(d.internalNote),
        events: {
          create: {
            status: d.initialStatus,
            note: nullable(d.initialNote),
            location: nullable(d.initialLocation),
            occurredAt: toDate(d.initialOccurredAt) ?? new Date(),
          },
        },
      },
      include: eventsInclude,
    });

    const serialized = serializeForAdmin(pkg as unknown as PackageWithEvents);
    if (d.notify !== false) {
      notifyPackageRegistered(serialized).catch((e) =>
        console.error("[email] registration notification failed:", e)
      );
    }

    res.status(201).json({ package: serialized });
  } catch (err) {
    next(err);
  }
}

export async function updatePackage(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = updateSchema.safeParse(req.body);
    if (!parsed.success) throw new HttpError(400, firstError(parsed.error));
    const d = parsed.data;

    const existing = await prisma.package.findUnique({ where: { id: (req.params.id as string) } });
    if (!existing) throw new HttpError(404, "Package not found.");

    const nextCategory = d.category ?? existing.category;
    const nextCustom =
      d.customCategory !== undefined ? d.customCategory : existing.customCategory ?? "";
    if (nextCategory === "Other" && !nextCustom.trim()) {
      throw new HttpError(400, "Please type the product name for the 'Other' category.");
    }

    const data: Record<string, unknown> = {};
    const directStrings: (keyof typeof d)[] = [
      "senderName", "senderEmail", "senderAddress", "senderCity", "senderCountry",
      "recipientName", "recipientEmail", "recipientAddress", "recipientCity", "recipientCountry",
      "category", "description",
    ];
    for (const k of directStrings) {
      if (d[k] !== undefined) data[k] = d[k];
    }
    // Nullable text fields: empty string clears them.
    const nullableFields: (keyof typeof d)[] = [
      "senderPhone", "recipientPhone", "customCategory", "weight", "dimensions",
      "senderNote", "adminComment", "internalNote",
    ];
    for (const k of nullableFields) {
      if (d[k] !== undefined) data[k] = nullable(d[k] as string);
    }
    if (d.declaredValue !== undefined) data.declaredValue = d.declaredValue;
    if (d.estimatedDelivery !== undefined) {
      data.estimatedDelivery = toDate(d.estimatedDelivery) ?? null;
    }

    const pkg = await prisma.package.update({
      where: { id: (req.params.id as string) },
      data,
      include: eventsInclude,
    });

    res.json({ package: serializeForAdmin(pkg as unknown as PackageWithEvents) });
  } catch (err) {
    next(err);
  }
}

export async function deletePackage(req: Request, res: Response, next: NextFunction) {
  try {
    const existing = await prisma.package.findUnique({ where: { id: (req.params.id as string) } });
    if (!existing) throw new HttpError(404, "Package not found.");
    await prisma.package.delete({ where: { id: (req.params.id as string) } });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

// ─── Status events (timeline) ───

export async function addEvent(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = eventSchema.safeParse(req.body);
    if (!parsed.success) throw new HttpError(400, firstError(parsed.error));
    const d = parsed.data;

    const pkg = await prisma.package.findUnique({ where: { id: (req.params.id as string) } });
    if (!pkg) throw new HttpError(404, "Package not found.");

    const created = await prisma.statusEvent.create({
      data: {
        packageId: pkg.id,
        status: d.status,
        note: nullable(d.note),
        location: nullable(d.location),
        occurredAt: toDate(d.occurredAt) ?? new Date(),
      },
    });

    const updated = await prisma.package.findUnique({
      where: { id: pkg.id },
      include: eventsInclude,
    });
    const serialized = serializeForAdmin(updated as unknown as PackageWithEvents);

    if (d.notify !== false) {
      notifyStatusChange(serialized, {
        status: created.status,
        note: created.note,
        location: created.location,
        occurredAt: created.occurredAt.toISOString(),
      }).catch((e) => console.error("[email] status-change notification failed:", e));
    }

    res.status(201).json({ package: serialized });
  } catch (err) {
    next(err);
  }
}

export async function updateEvent(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = eventUpdateSchema.safeParse(req.body);
    if (!parsed.success) throw new HttpError(400, firstError(parsed.error));
    const d = parsed.data;

    const event = await prisma.statusEvent.findUnique({ where: { id: (req.params.eventId as string) } });
    if (!event || event.packageId !== (req.params.id as string)) {
      throw new HttpError(404, "Status update not found.");
    }

    const data: Record<string, unknown> = {};
    if (d.status !== undefined) data.status = d.status;
    if (d.note !== undefined) data.note = nullable(d.note);
    if (d.location !== undefined) data.location = nullable(d.location);
    if (d.occurredAt !== undefined) data.occurredAt = toDate(d.occurredAt) ?? new Date();

    await prisma.statusEvent.update({ where: { id: event.id }, data });

    const updated = await prisma.package.findUnique({
      where: { id: (req.params.id as string) },
      include: eventsInclude,
    });
    res.json({ package: serializeForAdmin(updated as unknown as PackageWithEvents) });
  } catch (err) {
    next(err);
  }
}

export async function deleteEvent(req: Request, res: Response, next: NextFunction) {
  try {
    const event = await prisma.statusEvent.findUnique({ where: { id: (req.params.eventId as string) } });
    if (!event || event.packageId !== (req.params.id as string)) {
      throw new HttpError(404, "Status update not found.");
    }
    await prisma.statusEvent.delete({ where: { id: event.id } });

    const updated = await prisma.package.findUnique({
      where: { id: (req.params.id as string) },
      include: eventsInclude,
    });
    res.json({ package: serializeForAdmin(updated as unknown as PackageWithEvents) });
  } catch (err) {
    next(err);
  }
}

// ─── Dashboard stats ───

export async function getStats(_req: Request, res: Response, next: NextFunction) {
  try {
    const packages = await prisma.package.findMany({ include: eventsInclude });

    let inTransit = 0;
    let delivered = 0;
    let attention = 0;
    let totalValue = 0;
    const statusCounts = new Map<string, { label: string; tone: string; count: number }>();

    for (const pkg of packages as unknown as PackageWithEvents[]) {
      totalValue += pkg.declaredValue;
      const sorted = sortEventsDesc(pkg.events);
      const current = sorted[0];
      if (!current) continue;
      const info = getStatusInfo(current.status);

      const entry = statusCounts.get(info.key) || { label: info.label, tone: info.tone, count: 0 };
      entry.count += 1;
      statusCounts.set(info.key, entry);

      if (info.key === "Delivered") delivered += 1;
      else if (info.tone === "warning" || info.tone === "danger") attention += 1;
      else if (["transit", "hub", "customs", "delivery", "info"].includes(info.tone)) inTransit += 1;
    }

    // Packages created per day over the last 7 days.
    const days: { date: string; label: string; count: number }[] = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    for (let i = 6; i >= 0; i--) {
      const day = new Date(today);
      day.setDate(today.getDate() - i);
      const next = new Date(day);
      next.setDate(day.getDate() + 1);
      const count = packages.filter((p) => {
        const c = new Date(p.createdAt);
        return c >= day && c < next;
      }).length;
      days.push({
        date: day.toISOString(),
        label: day.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        count,
      });
    }

    const statusDistribution = [...statusCounts.values()].sort((a, b) => b.count - a.count);

    res.json({
      stats: {
        total: packages.length,
        inTransit,
        delivered,
        attention,
        totalValue,
      },
      charts: {
        last7Days: days,
        statusDistribution,
      },
    });
  } catch (err) {
    next(err);
  }
}
