import { env } from "../lib/env";

// Velora palette (mirrors the website's primary/secondary scales).
export const PALETTE = {
  primary: "#2563eb",
  primaryDark: "#1d4ed8",
  primaryDarker: "#1e3a8a",
  primaryLight: "#eff6ff",
  ink: "#0f172a",
  body: "#475569",
  muted: "#64748b",
  faint: "#94a3b8",
  border: "#e2e8f0",
  borderLight: "#f1f5f9",
  bg: "#eef2f7",
  card: "#ffffff",
  white: "#ffffff",
};

export type Tone =
  | "neutral"
  | "info"
  | "transit"
  | "hub"
  | "customs"
  | "delivery"
  | "success"
  | "warning"
  | "danger";

// Light badge background + readable text + a solid dot colour per tone.
export const TONE_HEX: Record<Tone, { bg: string; text: string; solid: string }> = {
  neutral: { bg: "#f1f5f9", text: "#334155", solid: "#64748b" },
  info: { bg: "#dbeafe", text: "#1d4ed8", solid: "#3b82f6" },
  transit: { bg: "#fef3c7", text: "#b45309", solid: "#f59e0b" },
  hub: { bg: "#f3e8ff", text: "#7e22ce", solid: "#a855f7" },
  customs: { bg: "#e0e7ff", text: "#4338ca", solid: "#6366f1" },
  delivery: { bg: "#cffafe", text: "#0e7490", solid: "#06b6d4" },
  success: { bg: "#dcfce7", text: "#15803d", solid: "#22c55e" },
  warning: { bg: "#ffedd5", text: "#c2410c", solid: "#f97316" },
  danger: { bg: "#fee2e2", text: "#b91c1c", solid: "#ef4444" },
};

export function toneHex(tone: string) {
  return TONE_HEX[tone as Tone] ?? TONE_HEX.neutral;
}

export const brand = {
  companyName: env.email.companyName,
  companyAddress: env.email.companyAddress,
  supportEmail: env.email.supportEmail,
  siteUrl: env.email.siteUrl,
};

export function trackingUrl(trackingNumber: string) {
  return `${env.email.siteUrl}/#track/${encodeURIComponent(trackingNumber)}`;
}
