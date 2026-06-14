import { Resend } from "resend";
import { render } from "@react-email/render";
import * as React from "react";
import { env } from "../lib/env";
import {
  RegisteredEmail,
  RegisteredSample,
  StatusUpdateEmail,
  StatusUpdateSample,
  ActionRequiredEmail,
  ActionRequiredSample,
  OutForDeliveryEmail,
  OutForDeliverySample,
  DeliveredEmail,
  DeliveredSample,
  ExceptionEmail,
  ExceptionSample,
} from "./templates";

// Usage: ts-node src/email/test-send.tsx <to-email> [from-address]
const TO = process.argv[2] || env.admin.email;
const supportDomain = env.email.supportEmail.split("@")[1] || "resend.dev";
const FROM_PRIMARY = process.argv[3] || `Velora <notifications@${supportDomain}>`;
const FROM_FALLBACK = "Velora <onboarding@resend.dev>";

const resend = new Resend(env.email.apiKey);
const siteHost = env.email.siteUrl.replace(/^https?:\/\//, "");

function personalize(sample: Record<string, string>): Record<string, string> {
  const tn = sample.trackingNumber;
  return {
    ...sample,
    recipientName: "Joshua",
    siteHost,
    trackingUrl: `${env.email.siteUrl}/#track/${encodeURIComponent(tn)}`,
  };
}

interface Entry {
  title: string;
  subject: string;
  Comp: React.ComponentType<any>;
  sample: Record<string, string>;
}

const ENTRIES: Entry[] = [
  { title: "Package Registered", subject: "Your Velora shipment is on its way (VL-8X2K-9P4M)", Comp: RegisteredEmail, sample: RegisteredSample },
  { title: "Status Update", subject: "Update on VL-7K2M-4R8T: In Transit", Comp: StatusUpdateEmail, sample: StatusUpdateSample },
  { title: "Action Required", subject: "Action needed on your shipment VL-3F7B-2H1N", Comp: ActionRequiredEmail, sample: ActionRequiredSample },
  { title: "Out for Delivery", subject: "Your package is out for delivery today (VL-8X2K-9P4M)", Comp: OutForDeliveryEmail, sample: OutForDeliverySample },
  { title: "Delivered", subject: "Delivered: your package VL-8X2K-9P4M has arrived", Comp: DeliveredEmail, sample: DeliveredSample },
  { title: "Shipment Exception / Delay", subject: "Update on your shipment VL-5A9C-7D3E: Delayed", Comp: ExceptionEmail, sample: ExceptionSample },
];

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

async function sendOne(entry: Entry, from: string) {
  const html = await render(<entry.Comp {...personalize(entry.sample)} />);
  return resend.emails.send({ from, to: TO, subject: entry.subject, html });
}

async function main() {
  if (!env.email.apiKey) {
    console.error("✗ RESEND_API_KEY is not set in .env");
    process.exit(1);
  }

  console.log(`Sending ${ENTRIES.length} test emails to ${TO}`);
  let activeFrom = FROM_PRIMARY;
  let ok = 0;

  for (const entry of ENTRIES) {
    let res = await sendOne(entry, activeFrom);

    // If the verified-domain sender is rejected, fall back to Resend's test sender.
    if (res.error && activeFrom !== FROM_FALLBACK) {
      console.log(`  ! "${activeFrom}" rejected (${res.error.message}); retrying from ${FROM_FALLBACK}`);
      activeFrom = FROM_FALLBACK;
      res = await sendOne(entry, activeFrom);
    }

    if (res.error) {
      console.log(`  ✗ ${entry.title}: ${res.error.message}`);
    } else {
      ok += 1;
      console.log(`  ✓ ${entry.title}  (id: ${res.data?.id})`);
    }
    await sleep(700); // stay under Resend's rate limit
  }

  console.log(`\nDone — ${ok}/${ENTRIES.length} sent from "${activeFrom}" to ${TO}`);
  if (ok > 0 && activeFrom === FROM_PRIMARY) {
    console.log(`Your verified sender works. Set EMAIL_FROM="${activeFrom}" in .env to enable live notifications.`);
  }
}

main().catch((err) => {
  console.error("Test send failed:", err);
  process.exit(1);
});
