import { Resend } from "resend";
import { render } from "@react-email/render";
import * as React from "react";
import { env } from "../lib/env";
import { brand, toneHex } from "./brand";
import { getStatusInfo } from "../statusCatalog";
import {
  RegisteredEmail,
  StatusUpdateEmail,
  ActionRequiredEmail,
  OutForDeliveryEmail,
  DeliveredEmail,
  ExceptionEmail,
} from "./templates";

const resend = env.email.apiKey ? new Resend(env.email.apiKey) : null;
const FROM = env.email.from;
const REPLY_TO = env.email.replyTo || "";
const SITE_HOST = env.email.siteUrl.replace(/^https?:\/\//, "");

// Statuses that mean the recipient must do something.
const ACTION_REQUIRED = new Set([
  "Customs Hold",
  "Duty & Tax Payment Required",
  "Awaiting Recipient Action",
  "Address Issue",
  "Payment Verification",
  "Held at Local Facility",
  "Delivery Attempted",
  "Inspection Required",
]);

// Statuses that are problems / delays (reassuring "exception" email).
const EXCEPTIONS = new Set([
  "Delayed",
  "Weather Delay",
  "Exception",
  "On Hold",
  "Rerouted",
  "Returned to Sender",
  "Lost in Transit",
  "Damaged",
  "Cancelled",
]);

export interface EmailPackage {
  trackingNumber: string;
  recipientName: string;
  recipientEmail: string;
  senderName: string;
  productLabel: string;
  senderCity: string;
  senderCountry: string;
  recipientCity: string;
  recipientCountry: string;
  estimatedDelivery: string | null;
  senderNote: string;
  adminComment: string;
}

export interface EmailEvent {
  status: string;
  note: string | null;
  location: string | null;
  occurredAt: string;
}

// ─── formatting helpers ───
function fmtDate(iso: string | null): string {
  if (!iso) return "To be confirmed";
  return new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}
function fmtDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}
function place(city: string, country: string): string {
  return [city, country].filter(Boolean).join(", ");
}
function trackUrl(tn: string): string {
  return `${env.email.siteUrl}/#track/${encodeURIComponent(tn)}`;
}

interface Dispatch {
  to: string;
  subject: string;
  templateId: string;
  variables: Record<string, string>;
  element: React.ReactElement;
}

async function dispatch({ to, subject, templateId, variables, element }: Dispatch) {
  if (!resend) {
    console.warn(`[email] RESEND_API_KEY not set — skipping "${subject}" to ${to}`);
    return;
  }
  if (!to) {
    console.warn(`[email] no recipient address — skipping "${subject}"`);
    return;
  }

  const payload: Record<string, unknown> = { from: FROM, to, subject };
  if (REPLY_TO) payload.replyTo = REPLY_TO;

  if (templateId) {
    payload.template = { id: templateId, variables };
  } else {
    payload.html = await render(element);
  }

  try {
    const { error } = await resend.emails.send(payload as never);
    if (error) {
      console.error(`[email] Resend error sending "${subject}":`, error);
    } else {
      console.log(`[email] sent "${subject}" to ${to}`);
    }
  } catch (err) {
    console.error(`[email] failed to send "${subject}":`, err);
  }
}

// ─────────────────────────── Public API ───────────────────────────

export async function notifyPackageRegistered(pkg: EmailPackage) {
  const vars = {
    recipientName: pkg.recipientName,
    senderName: pkg.senderName,
    trackingNumber: pkg.trackingNumber,
    trackingUrl: trackUrl(pkg.trackingNumber),
    siteHost: SITE_HOST,
    productLabel: pkg.productLabel,
    originLabel: place(pkg.senderCity, pkg.senderCountry),
    destLabel: place(pkg.recipientCity, pkg.recipientCountry),
    estimatedDelivery: fmtDate(pkg.estimatedDelivery),
    senderNote: pkg.senderNote || "",
  };
  await dispatch({
    to: pkg.recipientEmail,
    subject: `Your ${brand.companyName} shipment is on its way (${pkg.trackingNumber})`,
    templateId: env.email.templates.registered,
    variables: vars,
    element: <RegisteredEmail {...vars} />,
  });
}

export async function notifyStatusChange(pkg: EmailPackage, event: EmailEvent) {
  const status = event.status;
  if (status === "Out for Delivery") return notifyOutForDelivery(pkg, event);
  if (status === "Delivered") return notifyDelivered(pkg, event);
  if (ACTION_REQUIRED.has(status)) return notifyActionRequired(pkg, event);
  if (EXCEPTIONS.has(status)) return notifyException(pkg, event);
  return notifyStatusUpdate(pkg, event);
}

async function notifyStatusUpdate(pkg: EmailPackage, event: EmailEvent) {
  const info = getStatusInfo(event.status);
  const tone = toneHex(info.tone);
  const vars = {
    recipientName: pkg.recipientName,
    trackingNumber: pkg.trackingNumber,
    trackingUrl: trackUrl(pkg.trackingNumber),
    statusLabel: info.label,
    statusDescription: info.description || "Your shipment status has been updated.",
    statusBg: tone.bg,
    statusText: tone.text,
    stageNote: event.note || "",
    stageLocation: event.location || "",
    adminComment:
      pkg.adminComment || "Your shipment is progressing well. No action is needed from you right now.",
    productLabel: pkg.productLabel,
    originLabel: place(pkg.senderCity, pkg.senderCountry),
    destLabel: place(pkg.recipientCity, pkg.recipientCountry),
    estimatedDelivery: fmtDate(pkg.estimatedDelivery),
  };
  await dispatch({
    to: pkg.recipientEmail,
    subject: `Update on ${pkg.trackingNumber}: ${info.label}`,
    templateId: env.email.templates.statusUpdate,
    variables: vars,
    element: <StatusUpdateEmail {...vars} />,
  });
}

async function notifyActionRequired(pkg: EmailPackage, event: EmailEvent) {
  const info = getStatusInfo(event.status);
  const tone = toneHex(info.tone);
  const vars = {
    recipientName: pkg.recipientName,
    trackingNumber: pkg.trackingNumber,
    trackingUrl: trackUrl(pkg.trackingNumber),
    statusLabel: info.label,
    statusDescription: info.description || "Your shipment needs your attention.",
    statusBg: tone.bg,
    statusText: tone.text,
    stageLocation: event.location || "",
    adminComment:
      pkg.adminComment ||
      event.note ||
      "Please contact our team so we can tell you exactly what's needed to release your shipment.",
    productLabel: pkg.productLabel,
    originLabel: place(pkg.senderCity, pkg.senderCountry),
    destLabel: place(pkg.recipientCity, pkg.recipientCountry),
  };
  await dispatch({
    to: pkg.recipientEmail,
    subject: `Action needed on your shipment ${pkg.trackingNumber}`,
    templateId: env.email.templates.actionRequired,
    variables: vars,
    element: <ActionRequiredEmail {...vars} />,
  });
}

async function notifyOutForDelivery(pkg: EmailPackage, event: EmailEvent) {
  const vars = {
    recipientName: pkg.recipientName,
    trackingNumber: pkg.trackingNumber,
    trackingUrl: trackUrl(pkg.trackingNumber),
    productLabel: pkg.productLabel,
    destLabel: place(pkg.recipientCity, pkg.recipientCountry),
    estimatedDelivery: pkg.estimatedDelivery ? fmtDate(pkg.estimatedDelivery) : "Today",
    adminComment: pkg.adminComment || event.note || "",
  };
  await dispatch({
    to: pkg.recipientEmail,
    subject: `Your package is out for delivery today (${pkg.trackingNumber})`,
    templateId: env.email.templates.outForDelivery,
    variables: vars,
    element: <OutForDeliveryEmail {...vars} />,
  });
}

async function notifyDelivered(pkg: EmailPackage, event: EmailEvent) {
  const vars = {
    recipientName: pkg.recipientName,
    trackingNumber: pkg.trackingNumber,
    trackingUrl: trackUrl(pkg.trackingNumber),
    productLabel: pkg.productLabel,
    destLabel: place(pkg.recipientCity, pkg.recipientCountry),
    deliveredOn: fmtDateTime(event.occurredAt),
    senderName: pkg.senderName,
    adminComment: pkg.adminComment || event.note || "Thank you for shipping with Velora.",
  };
  await dispatch({
    to: pkg.recipientEmail,
    subject: `Delivered: your package ${pkg.trackingNumber} has arrived`,
    templateId: env.email.templates.delivered,
    variables: vars,
    element: <DeliveredEmail {...vars} />,
  });
}

async function notifyException(pkg: EmailPackage, event: EmailEvent) {
  const info = getStatusInfo(event.status);
  const tone = toneHex(info.tone);
  const vars = {
    recipientName: pkg.recipientName,
    trackingNumber: pkg.trackingNumber,
    trackingUrl: trackUrl(pkg.trackingNumber),
    statusLabel: info.label,
    statusDescription: info.description || "There's an update on your shipment.",
    statusBg: tone.bg,
    statusText: tone.text,
    stageLocation: event.location || "",
    adminComment:
      pkg.adminComment ||
      event.note ||
      "Our team is actively managing your shipment and will keep you updated.",
    productLabel: pkg.productLabel,
    originLabel: place(pkg.senderCity, pkg.senderCountry),
    destLabel: place(pkg.recipientCity, pkg.recipientCountry),
    estimatedDelivery: fmtDate(pkg.estimatedDelivery),
  };
  await dispatch({
    to: pkg.recipientEmail,
    subject: `Update on your shipment ${pkg.trackingNumber}: ${info.label}`,
    templateId: env.email.templates.exception,
    variables: vars,
    element: <ExceptionEmail {...vars} />,
  });
}
