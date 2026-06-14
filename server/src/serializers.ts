import { getStatusInfo } from "./statusCatalog";

export interface EventRow {
  id: string;
  status: string;
  note: string | null;
  location: string | null;
  occurredAt: Date;
  createdAt: Date;
}

export interface PackageWithEvents {
  id: string;
  trackingNumber: string;
  senderName: string;
  senderEmail: string;
  senderPhone: string | null;
  senderAddress: string;
  senderCity: string;
  senderCountry: string;
  recipientName: string;
  recipientEmail: string;
  recipientPhone: string | null;
  recipientAddress: string;
  recipientCity: string;
  recipientCountry: string;
  category: string;
  customCategory: string | null;
  description: string;
  weight: string | null;
  dimensions: string | null;
  declaredValue: number;
  estimatedDelivery: Date | null;
  senderNote: string | null;
  adminComment: string | null;
  internalNote: string | null;
  events: EventRow[];
  createdAt: Date;
  updatedAt: Date;
}

/** Newest stage first (current status = sorted[0]). */
export function sortEventsDesc(events: EventRow[]): EventRow[] {
  return [...events].sort((a, b) => {
    const diff = b.occurredAt.getTime() - a.occurredAt.getTime();
    if (diff !== 0) return diff;
    return b.createdAt.getTime() - a.createdAt.getTime();
  });
}

function enrichEvent(e: EventRow) {
  const info = getStatusInfo(e.status);
  return {
    id: e.id,
    status: e.status,
    label: info.label,
    description: info.description,
    tone: info.tone,
    note: e.note,
    location: e.location,
    occurredAt: e.occurredAt.toISOString(),
    createdAt: e.createdAt.toISOString(),
  };
}

function currentStatusOf(sorted: EventRow[]) {
  if (sorted.length === 0) return null;
  const info = getStatusInfo(sorted[0].status);
  return {
    key: info.key,
    label: info.label,
    description: info.description,
    tone: info.tone,
    note: sorted[0].note,
    location: sorted[0].location,
    occurredAt: sorted[0].occurredAt.toISOString(),
  };
}

/** Full view for the authenticated admin (includes private fields). */
export function serializeForAdmin(pkg: PackageWithEvents) {
  const sorted = sortEventsDesc(pkg.events);
  return {
    id: pkg.id,
    trackingNumber: pkg.trackingNumber,
    senderName: pkg.senderName,
    senderEmail: pkg.senderEmail,
    senderPhone: pkg.senderPhone ?? "",
    senderAddress: pkg.senderAddress,
    senderCity: pkg.senderCity,
    senderCountry: pkg.senderCountry,
    recipientName: pkg.recipientName,
    recipientEmail: pkg.recipientEmail,
    recipientPhone: pkg.recipientPhone ?? "",
    recipientAddress: pkg.recipientAddress,
    recipientCity: pkg.recipientCity,
    recipientCountry: pkg.recipientCountry,
    category: pkg.category,
    customCategory: pkg.customCategory ?? "",
    productLabel: pkg.customCategory?.trim() || pkg.category,
    description: pkg.description,
    weight: pkg.weight ?? "",
    dimensions: pkg.dimensions ?? "",
    declaredValue: pkg.declaredValue,
    estimatedDelivery: pkg.estimatedDelivery?.toISOString() ?? null,
    senderNote: pkg.senderNote ?? "",
    adminComment: pkg.adminComment ?? "",
    internalNote: pkg.internalNote ?? "",
    currentStatus: currentStatusOf(sorted),
    events: sorted.map(enrichEvent),
    createdAt: pkg.createdAt.toISOString(),
    updatedAt: pkg.updatedAt.toISOString(),
  };
}

/**
 * Sanitized view for the public tracking page.
 * Deliberately omits emails, phones, exact addresses, declared value, and internal notes.
 */
export function serializeForPublic(pkg: PackageWithEvents) {
  const sorted = sortEventsDesc(pkg.events);
  return {
    trackingNumber: pkg.trackingNumber,
    productLabel: pkg.customCategory?.trim() || pkg.category,
    description: pkg.description,
    weight: pkg.weight ?? "",
    dimensions: pkg.dimensions ?? "",
    senderName: pkg.senderName,
    recipientName: pkg.recipientName,
    origin: { city: pkg.senderCity, country: pkg.senderCountry },
    destination: { city: pkg.recipientCity, country: pkg.recipientCountry },
    estimatedDelivery: pkg.estimatedDelivery?.toISOString() ?? null,
    senderNote: pkg.senderNote ?? "",
    adminComment: pkg.adminComment ?? "",
    currentStatus: currentStatusOf(sorted),
    events: sorted.map((e) => {
      const enriched = enrichEvent(e);
      // Drop the internal createdAt timestamp from the public timeline.
      const { createdAt, ...rest } = enriched;
      return rest;
    }),
    registeredAt: pkg.createdAt.toISOString(),
  };
}
