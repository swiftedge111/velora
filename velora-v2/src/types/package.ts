// API-aligned types for Velora consignments.

export interface StatusEvent {
  id: string;
  status: string;
  label: string;
  description: string;
  tone: string;
  note: string | null;
  location: string | null;
  occurredAt: string;
  createdAt?: string;
}

export interface CurrentStatus {
  key: string;
  label: string;
  description: string;
  tone: string;
  note: string | null;
  location: string | null;
  occurredAt: string;
}

/** Full admin view of a package (includes private fields). */
export interface Package {
  id: string;
  trackingNumber: string;

  senderName: string;
  senderEmail: string;
  senderPhone: string;
  senderAddress: string;
  senderCity: string;
  senderCountry: string;

  recipientName: string;
  recipientEmail: string;
  recipientPhone: string;
  recipientAddress: string;
  recipientCity: string;
  recipientCountry: string;

  category: string;
  customCategory: string;
  productLabel: string;
  description: string;
  weight: string;
  dimensions: string;
  declaredValue: number;
  estimatedDelivery: string | null;

  senderNote: string;
  adminComment: string;
  internalNote: string;

  currentStatus: CurrentStatus | null;
  events: StatusEvent[];
  createdAt: string;
  updatedAt: string;
}

/** Sanitized public tracking view. */
export interface PublicTracking {
  trackingNumber: string;
  productLabel: string;
  description: string;
  weight: string;
  dimensions: string;
  senderName: string;
  recipientName: string;
  origin: { city: string; country: string };
  destination: { city: string; country: string };
  estimatedDelivery: string | null;
  senderNote: string;
  adminComment: string;
  currentStatus: CurrentStatus | null;
  events: Omit<StatusEvent, "createdAt">[];
  registeredAt: string;
}

export interface DashboardStats {
  stats: {
    total: number;
    inTransit: number;
    delivered: number;
    attention: number;
    totalValue: number;
  };
  charts: {
    last7Days: { date: string; label: string; count: number }[];
    statusDistribution: { label: string; tone: string; count: number }[];
  };
}

export const CATEGORY_OPTIONS = [
  "Documents",
  "Electronics",
  "Clothing & Textiles",
  "Food & Beverages",
  "Machinery & Parts",
  "Medical Supplies",
  "Furniture",
  "Automotive",
  "Personal Effects",
  "Other",
] as const;
