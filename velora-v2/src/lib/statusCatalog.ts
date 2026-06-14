// ─────────────────────────────────────────────────────────────────────────
// Velora status catalog (frontend copy).
//
// ⚠️  Keep in sync with the backend source of truth at:
//     server/src/statusCatalog.ts
// ─────────────────────────────────────────────────────────────────────────

export type StatusTone =
  | "neutral"
  | "info"
  | "transit"
  | "hub"
  | "customs"
  | "delivery"
  | "success"
  | "warning"
  | "danger";

export interface StatusInfo {
  key: string;
  label: string;
  description: string;
  tone: StatusTone;
}

export const STATUS_CATALOG: StatusInfo[] = [
  { key: "Registered", label: "Registered", tone: "neutral", description: "Shipment details received and logged in our system." },
  { key: "Label Created", label: "Label Created", tone: "neutral", description: "Shipping label generated; awaiting pickup." },
  { key: "Picked Up", label: "Picked Up", tone: "info", description: "Parcel collected from the sender." },
  { key: "Arrived at Origin Facility", label: "Arrived at Origin Facility", tone: "info", description: "Received and scanned at the origin facility." },
  { key: "Departed Origin Facility", label: "Departed Origin Facility", tone: "transit", description: "Left the origin facility, en route to the destination country." },
  { key: "In Transit", label: "In Transit", tone: "transit", description: "On the move between facilities." },
  { key: "In Flight", label: "In Flight", tone: "transit", description: "Airborne on an international flight to the destination country." },
  { key: "Arrived at Transit Hub", label: "Arrived at Transit Hub", tone: "hub", description: "Reached an intermediate sorting hub." },
  { key: "At Sorting Hub", label: "At Sorting Hub", tone: "hub", description: "Being sorted at a regional hub." },
  { key: "Departed Transit Hub", label: "Departed Transit Hub", tone: "transit", description: "Left the intermediate hub toward the destination." },
  { key: "Arrived in Destination Country", label: "Arrived in Destination Country", tone: "info", description: "Landed in the destination country." },
  { key: "Customs Clearance", label: "Customs Clearance", tone: "customs", description: "Undergoing routine customs inspection." },
  { key: "Customs Hold", label: "Customs Hold", tone: "warning", description: "Held by customs — action may be required. See the note below." },
  { key: "Duty & Tax Payment Required", label: "Duty & Tax Payment Required", tone: "warning", description: "Import duties or taxes must be paid before the parcel can be released." },
  { key: "Customs Cleared", label: "Customs Cleared", tone: "success", description: "Released by customs and cleared for onward delivery." },
  { key: "Inspection Required", label: "Inspection Required", tone: "warning", description: "Flagged for additional security or quality inspection." },
  { key: "Arrived at Destination Facility", label: "Arrived at Destination Facility", tone: "delivery", description: "At the local delivery facility near the recipient." },
  { key: "Out for Delivery", label: "Out for Delivery", tone: "delivery", description: "With the courier for final delivery today." },
  { key: "Delivery Attempted", label: "Delivery Attempted", tone: "warning", description: "Delivery was attempted but could not be completed." },
  { key: "Held at Local Facility", label: "Held at Local Facility", tone: "warning", description: "Awaiting pickup or a rescheduled delivery at a local facility." },
  { key: "Awaiting Recipient Action", label: "Awaiting Recipient Action", tone: "warning", description: "Waiting on the recipient to provide details or instructions." },
  { key: "Address Issue", label: "Address Issue", tone: "warning", description: "The delivery address could not be verified — please confirm it." },
  { key: "Delayed", label: "Delayed", tone: "warning", description: "Delayed due to operational factors. A new estimate will follow." },
  { key: "Weather Delay", label: "Weather Delay", tone: "warning", description: "Delayed by adverse weather conditions." },
  { key: "Rerouted", label: "Rerouted", tone: "info", description: "Rerouted to a new facility or destination." },
  { key: "On Hold", label: "On Hold", tone: "warning", description: "Temporarily paused. See the note below for details." },
  { key: "Payment Verification", label: "Payment Verification", tone: "warning", description: "Awaiting payment or fee verification before release." },
  { key: "Exception", label: "Exception", tone: "danger", description: "An unexpected issue occurred and is being resolved." },
  { key: "Returned to Sender", label: "Returned to Sender", tone: "danger", description: "Being returned to the sender." },
  { key: "Delivered", label: "Delivered", tone: "success", description: "Successfully delivered to the recipient." },
  { key: "Cancelled", label: "Cancelled", tone: "danger", description: "This shipment has been cancelled." },
  { key: "Lost in Transit", label: "Lost in Transit", tone: "danger", description: "Under investigation — the parcel could not be located." },
  { key: "Damaged", label: "Damaged", tone: "danger", description: "Damage was reported; a claim is being processed." },
];

const STATUS_MAP: Record<string, StatusInfo> = Object.fromEntries(
  STATUS_CATALOG.map((s) => [s.key, s])
);

export function getStatusInfo(key: string): StatusInfo {
  return STATUS_MAP[key] ?? { key, label: key, description: "", tone: "neutral" };
}

// Full literal class strings (so Tailwind's scanner picks them up).
const BADGE: Record<StatusTone, string> = {
  neutral: "bg-slate-100 text-slate-700",
  info: "bg-blue-100 text-blue-700",
  transit: "bg-amber-100 text-amber-700",
  hub: "bg-purple-100 text-purple-700",
  customs: "bg-indigo-100 text-indigo-700",
  delivery: "bg-cyan-100 text-cyan-700",
  success: "bg-green-100 text-green-700",
  warning: "bg-orange-100 text-orange-700",
  danger: "bg-red-100 text-red-700",
};

const DOT: Record<StatusTone, string> = {
  neutral: "bg-slate-400",
  info: "bg-blue-500",
  transit: "bg-amber-500",
  hub: "bg-purple-500",
  customs: "bg-indigo-500",
  delivery: "bg-cyan-500",
  success: "bg-green-500",
  warning: "bg-orange-500",
  danger: "bg-red-500",
};

const TEXT: Record<StatusTone, string> = {
  neutral: "text-slate-600",
  info: "text-blue-600",
  transit: "text-amber-600",
  hub: "text-purple-600",
  customs: "text-indigo-600",
  delivery: "text-cyan-600",
  success: "text-green-600",
  warning: "text-orange-600",
  danger: "text-red-600",
};

export const toneBadge = (tone: string) => BADGE[(tone as StatusTone)] ?? BADGE.neutral;
export const toneDot = (tone: string) => DOT[(tone as StatusTone)] ?? DOT.neutral;
export const toneText = (tone: string) => TEXT[(tone as StatusTone)] ?? TEXT.neutral;
