import { render } from "@react-email/render";
import * as fs from "fs";
import * as path from "path";
import * as React from "react";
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

interface TemplateDef {
  name: string;
  title: string;
  envKey: string;
  Comp: React.ComponentType<any>;
  // Each sample is a typed props interface (all string-valued); kept loose here.
  sample: Record<string, string> | object;
}

function keysOf(sample: object): string[] {
  return Object.keys(sample);
}
function valOf(sample: object, key: string): string {
  return String((sample as Record<string, string>)[key] ?? "");
}

const TEMPLATES: TemplateDef[] = [
  { name: "01-package-registered", title: "Package Registered", envKey: "RESEND_TEMPLATE_REGISTERED", Comp: RegisteredEmail, sample: RegisteredSample },
  { name: "02-status-update", title: "Status Update", envKey: "RESEND_TEMPLATE_STATUS_UPDATE", Comp: StatusUpdateEmail, sample: StatusUpdateSample },
  { name: "03-action-required", title: "Action Required", envKey: "RESEND_TEMPLATE_ACTION_REQUIRED", Comp: ActionRequiredEmail, sample: ActionRequiredSample },
  { name: "04-out-for-delivery", title: "Out for Delivery", envKey: "RESEND_TEMPLATE_OUT_FOR_DELIVERY", Comp: OutForDeliveryEmail, sample: OutForDeliverySample },
  { name: "05-delivered", title: "Delivered", envKey: "RESEND_TEMPLATE_DELIVERED", Comp: DeliveredEmail, sample: DeliveredSample },
  { name: "06-shipment-exception", title: "Shipment Exception / Delay", envKey: "RESEND_TEMPLATE_EXCEPTION", Comp: ExceptionEmail, sample: ExceptionSample },
];

const OUT = path.join(__dirname, "..", "..", "emails", "out");
const UPLOAD_DIR = path.join(OUT, "upload");
const PREVIEW_DIR = path.join(OUT, "preview");

function tokenize(sample: object): Record<string, string> {
  return Object.fromEntries(Object.keys(sample).map((k) => [k, `{{{${k}}}}`]));
}

async function main() {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  fs.mkdirSync(PREVIEW_DIR, { recursive: true });

  const manifestLines: string[] = [
    "# Velora email templates — Resend upload guide",
    "",
    "For each template below:",
    "1. In Resend → **Templates → Create template → Import HTML**, paste the matching file from `emails/out/upload/`.",
    "2. Resend will detect the `{{{variables}}}`. Save/publish the template.",
    "3. Copy the template **ID** and put it in `.env` under the listed key.",
    "",
    "The `emails/out/preview/` files show each email filled with realistic sample data — open them in a browser to review the design.",
    "",
    "---",
    "",
  ];

  for (const t of TEMPLATES) {
    const uploadHtml = await render(<t.Comp {...tokenize(t.sample)} />, { pretty: true });
    const previewHtml = await render(<t.Comp {...t.sample} />, { pretty: true });

    fs.writeFileSync(path.join(UPLOAD_DIR, `${t.name}.html`), uploadHtml, "utf8");
    fs.writeFileSync(path.join(PREVIEW_DIR, `${t.name}.html`), previewHtml, "utf8");

    const vars = keysOf(t.sample);
    manifestLines.push(`## ${t.title}`);
    manifestLines.push(`- Upload file: \`emails/out/upload/${t.name}.html\``);
    manifestLines.push(`- Preview file: \`emails/out/preview/${t.name}.html\``);
    manifestLines.push(`- Put the template ID in \`.env\` → \`${t.envKey}\``);
    manifestLines.push(`- Variables (${vars.length}):`);
    for (const v of vars) {
      manifestLines.push(`  - \`${v}\` — e.g. "${valOf(t.sample, v).slice(0, 70)}"`);
    }
    manifestLines.push("");
  }

  fs.writeFileSync(path.join(OUT, "VARIABLES.md"), manifestLines.join("\n"), "utf8");

  console.log(`✓ Rendered ${TEMPLATES.length} templates`);
  console.log(`  Upload HTML  → emails/out/upload/`);
  console.log(`  Previews     → emails/out/preview/`);
  console.log(`  Guide        → emails/out/VARIABLES.md`);
}

main().catch((err) => {
  console.error("Email build failed:", err);
  process.exit(1);
});
