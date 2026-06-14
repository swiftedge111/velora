import { Request, Response, NextFunction } from "express";
import { prisma } from "../lib/prisma";
import { HttpError } from "../middleware/error";
import { serializeForPublic, PackageWithEvents } from "../serializers";

/** Public, unauthenticated lookup by tracking number. */
export async function track(req: Request, res: Response, next: NextFunction) {
  try {
    const number = ((req.params.trackingNumber as string) || "").trim().toUpperCase();
    if (!number) throw new HttpError(400, "Please enter a tracking number.");

    const pkg = await prisma.package.findUnique({
      where: { trackingNumber: number },
      include: {
        events: { orderBy: [{ occurredAt: "desc" }, { createdAt: "desc" }] },
      },
    });

    if (!pkg) {
      throw new HttpError(
        404,
        "We couldn't find a shipment with that tracking number. Please double-check it and try again."
      );
    }

    res.json({ tracking: serializeForPublic(pkg as unknown as PackageWithEvents) });
  } catch (err) {
    next(err);
  }
}
