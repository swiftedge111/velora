import { Section, Text } from "@react-email/components";
import * as React from "react";
import { PALETTE, brand } from "./brand";
import {
  EmailShell,
  Eyebrow,
  H1,
  P,
  StatusPill,
  CtaButton,
  TrackingBlock,
  FactsCard,
  Callout,
} from "./components";

const ACCENT = {
  primary: "#2563eb",
  action: "#f97316",
  delivery: "#06b6d4",
  delivered: "#22c55e",
  exception: "#f59e0b",
};

function ButtonRow({ href, label, color }: { href: string; label: string; color?: string }) {
  return (
    <Section style={{ textAlign: "center", margin: "4px 0 24px" }}>
      <CtaButton href={href} label={label} color={color} />
    </Section>
  );
}

function StatusBlock({
  statusLabel,
  statusBg,
  statusText,
  statusDescription,
  stageNote,
  stageLocation,
}: {
  statusLabel: string;
  statusBg: string;
  statusText: string;
  statusDescription: string;
  stageNote?: string;
  stageLocation?: string;
}) {
  return (
    <Section
      style={{
        border: `1px solid ${PALETTE.border}`,
        borderRadius: "12px",
        padding: "16px 18px",
        margin: "0 0 20px",
      }}
    >
      <StatusPill label={statusLabel} bg={statusBg} text={statusText} />
      <Text style={{ fontSize: "14px", lineHeight: "22px", color: PALETTE.body, margin: "12px 0 0" }}>
        {statusDescription}
      </Text>
      {stageNote ? (
        <Text style={{ fontSize: "14px", fontStyle: "italic", color: PALETTE.ink, margin: "8px 0 0" }}>
          &ldquo;{stageNote}&rdquo;
        </Text>
      ) : null}
      {stageLocation ? (
        <Text style={{ fontSize: "12px", color: PALETTE.muted, margin: "8px 0 0" }}>
          Location · {stageLocation}
        </Text>
      ) : null}
    </Section>
  );
}

// ─────────────────────────── 1. Package Registered ───────────────────────────

export interface RegisteredProps {
  recipientName: string;
  senderName: string;
  trackingNumber: string;
  trackingUrl: string;
  siteHost: string;
  productLabel: string;
  originLabel: string;
  destLabel: string;
  estimatedDelivery: string;
  senderNote: string;
}

export function RegisteredEmail(p: RegisteredProps) {
  return (
    <EmailShell preheader={`Your shipment ${p.trackingNumber} is on its way — track it anytime.`} accent={ACCENT.primary}>
      <Eyebrow>Shipment Registered</Eyebrow>
      <H1>A package is on its way to you</H1>
      <P>
        Hi {p.recipientName}, {p.senderName} has registered a shipment with {brand.companyName} addressed
        to you. You can follow its journey in real time using the tracking number below — and we&rsquo;ll
        email you whenever its status changes.
      </P>

      <TrackingBlock trackingNumber={p.trackingNumber} siteHost={p.siteHost} />
      <ButtonRow href={p.trackingUrl} label="Track Your Package" />

      <FactsCard
        rows={[
          { label: "Product", value: p.productLabel },
          { label: "Sent by", value: p.senderName },
          { label: "From", value: p.originLabel },
          { label: "To", value: p.destLabel },
          { label: "Estimated delivery", value: p.estimatedDelivery },
        ]}
      />

      {p.senderNote ? (
        <Callout
          title={`Note from ${p.senderName}`}
          body={p.senderNote}
          barColor="#06b6d4"
          bgColor="#ecfeff"
          titleColor="#0e7490"
        />
      ) : null}

      <P muted>
        To track your package, tap the button above or enter <strong>{p.trackingNumber}</strong> at{" "}
        {p.siteHost}. Keep this number safe — you&rsquo;ll need it to follow your delivery.
      </P>
    </EmailShell>
  );
}

export const RegisteredSample: RegisteredProps = {
  recipientName: "Jane Cooper",
  senderName: "TechCorp Ltd",
  trackingNumber: "VL-8X2K-9P4M",
  trackingUrl: "https://velora.example.com/#track/VL-8X2K-9P4M",
  siteHost: "velora.example.com",
  productLabel: "Server hardware — 2 rack-mounted units",
  originLabel: "San Francisco, United States",
  destLabel: "London, United Kingdom",
  estimatedDelivery: "June 18, 2026",
  senderNote: "Hi Jane — these are the replacement units for the data centre. Please sign on arrival.",
};

// ─────────────────────────── 2. Status Update ───────────────────────────

export interface StatusUpdateProps {
  recipientName: string;
  trackingNumber: string;
  trackingUrl: string;
  statusLabel: string;
  statusDescription: string;
  statusBg: string;
  statusText: string;
  stageNote: string;
  stageLocation: string;
  adminComment: string;
  productLabel: string;
  originLabel: string;
  destLabel: string;
  estimatedDelivery: string;
}

export function StatusUpdateEmail(p: StatusUpdateProps) {
  return (
    <EmailShell preheader={`Update on ${p.trackingNumber}: ${p.statusLabel}`} accent={ACCENT.primary}>
      <Eyebrow>Shipment Update</Eyebrow>
      <H1>Your shipment status has been updated</H1>
      <P>
        Hi {p.recipientName}, here&rsquo;s the latest on your package{" "}
        <strong>{p.trackingNumber}</strong>.
      </P>

      <StatusBlock
        statusLabel={p.statusLabel}
        statusBg={p.statusBg}
        statusText={p.statusText}
        statusDescription={p.statusDescription}
        stageNote={p.stageNote}
        stageLocation={p.stageLocation}
      />

      {p.adminComment ? (
        <Callout
          title="A note from our team"
          body={p.adminComment}
          barColor={ACCENT.primary}
          bgColor={PALETTE.primaryLight}
          titleColor={PALETTE.primaryDark}
        />
      ) : null}

      <ButtonRow href={p.trackingUrl} label="View Full Journey" />

      <FactsCard
        rows={[
          { label: "Product", value: p.productLabel },
          { label: "From", value: p.originLabel },
          { label: "To", value: p.destLabel },
          { label: "Estimated delivery", value: p.estimatedDelivery },
        ]}
      />
    </EmailShell>
  );
}

export const StatusUpdateSample: StatusUpdateProps = {
  recipientName: "Carlos Rivera",
  trackingNumber: "VL-7K2M-4R8T",
  trackingUrl: "https://velora.example.com/#track/VL-7K2M-4R8T",
  statusLabel: "In Transit",
  statusDescription: "On the move between facilities.",
  statusBg: "#fef3c7",
  statusText: "#b45309",
  stageNote: "On vessel to Manzanillo.",
  stageLocation: "Pacific Ocean",
  adminComment: "Your shipment is on schedule. We'll let you know as soon as it reaches the destination port.",
  productLabel: "Engine components — crankshaft & pistons",
  originLabel: "Tokyo, Japan",
  destLabel: "Mexico City, Mexico",
  estimatedDelivery: "June 17, 2026",
};

// ─────────────────────────── 3. Action Required ───────────────────────────

export interface ActionRequiredProps {
  recipientName: string;
  trackingNumber: string;
  trackingUrl: string;
  statusLabel: string;
  statusDescription: string;
  statusBg: string;
  statusText: string;
  stageLocation: string;
  adminComment: string;
  productLabel: string;
  originLabel: string;
  destLabel: string;
}

export function ActionRequiredEmail(p: ActionRequiredProps) {
  return (
    <EmailShell preheader={`Action needed on shipment ${p.trackingNumber}`} accent={ACCENT.action}>
      <Eyebrow>
        <span style={{ color: ACCENT.action }}>Action Required</span>
      </Eyebrow>
      <H1>Action needed to keep your shipment moving</H1>
      <P>
        Hi {p.recipientName}, your package <strong>{p.trackingNumber}</strong> needs your attention
        before it can continue its journey.
      </P>

      <StatusBlock
        statusLabel={p.statusLabel}
        statusBg={p.statusBg}
        statusText={p.statusText}
        statusDescription={p.statusDescription}
        stageLocation={p.stageLocation}
      />

      <Callout
        title="What you need to do"
        body={p.adminComment}
        barColor={ACCENT.action}
        bgColor="#fff7ed"
        titleColor="#c2410c"
      />

      <ButtonRow href={p.trackingUrl} label="Resolve &amp; Track" color={ACCENT.action} />

      <FactsCard
        rows={[
          { label: "Product", value: p.productLabel },
          { label: "From", value: p.originLabel },
          { label: "To", value: p.destLabel },
        ]}
      />

      <P muted>
        If you&rsquo;ve already taken care of this, please disregard this message. Need help? Reply to
        this email or contact us at {brand.supportEmail}.
      </P>
    </EmailShell>
  );
}

export const ActionRequiredSample: ActionRequiredProps = {
  recipientName: "Dr. Sarah Chen",
  trackingNumber: "VL-3F7B-2H1N",
  trackingUrl: "https://velora.example.com/#track/VL-3F7B-2H1N",
  statusLabel: "Customs Hold",
  statusDescription: "Held by customs — action may be required. See the note below.",
  statusBg: "#ffedd5",
  statusText: "#c2410c",
  stageLocation: "Singapore",
  adminComment:
    "Customs is holding this shipment pending an import permit. Please email a copy of your facility's import licence to clearance@velora.com so we can release it.",
  productLabel: "Medical diagnostic equipment",
  originLabel: "Berlin, Germany",
  destLabel: "Singapore, Singapore",
};

// ─────────────────────────── 4. Out for Delivery ───────────────────────────

export interface OutForDeliveryProps {
  recipientName: string;
  trackingNumber: string;
  trackingUrl: string;
  productLabel: string;
  destLabel: string;
  estimatedDelivery: string;
  adminComment: string;
}

export function OutForDeliveryEmail(p: OutForDeliveryProps) {
  return (
    <EmailShell preheader={`Your package ${p.trackingNumber} is arriving today`} accent={ACCENT.delivery}>
      <Eyebrow>
        <span style={{ color: "#0e7490" }}>Out for Delivery</span>
      </Eyebrow>
      <H1>Your package arrives today</H1>
      <P>
        Hi {p.recipientName}, great news — your package <strong>{p.trackingNumber}</strong> is out for
        delivery and should reach you today. Please make sure someone is available to receive it.
      </P>

      <ButtonRow href={p.trackingUrl} label="Track Your Delivery" color={ACCENT.delivery} />

      <FactsCard
        rows={[
          { label: "Product", value: p.productLabel },
          { label: "Delivering to", value: p.destLabel },
          { label: "Expected", value: p.estimatedDelivery },
        ]}
      />

      {p.adminComment ? (
        <Callout
          title="A note from our team"
          body={p.adminComment}
          barColor={ACCENT.delivery}
          bgColor="#ecfeff"
          titleColor="#0e7490"
        />
      ) : null}
    </EmailShell>
  );
}

export const OutForDeliverySample: OutForDeliveryProps = {
  recipientName: "Jane Cooper",
  trackingNumber: "VL-8X2K-9P4M",
  trackingUrl: "https://velora.example.com/#track/VL-8X2K-9P4M",
  productLabel: "Server hardware — 2 rack-mounted units",
  destLabel: "London, United Kingdom",
  estimatedDelivery: "Today by 6:00 PM",
  adminComment: "Our courier will call you on arrival. A lift gate is arranged for the heavy units.",
};

// ─────────────────────────── 5. Delivered ───────────────────────────

export interface DeliveredProps {
  recipientName: string;
  trackingNumber: string;
  trackingUrl: string;
  productLabel: string;
  destLabel: string;
  deliveredOn: string;
  senderName: string;
  adminComment: string;
}

export function DeliveredEmail(p: DeliveredProps) {
  return (
    <EmailShell preheader={`Your package ${p.trackingNumber} has been delivered`} accent={ACCENT.delivered}>
      <Eyebrow>
        <span style={{ color: "#15803d" }}>Delivered</span>
      </Eyebrow>
      <H1>Your package has been delivered</H1>
      <P>
        Hi {p.recipientName}, your package <strong>{p.trackingNumber}</strong> has been delivered. We
        hope everything arrived in perfect condition.
      </P>

      <FactsCard
        rows={[
          { label: "Product", value: p.productLabel },
          { label: "Delivered to", value: p.destLabel },
          { label: "Delivered on", value: p.deliveredOn },
          { label: "Sent by", value: p.senderName },
        ]}
      />

      {p.adminComment ? (
        <Callout
          title="A note from our team"
          body={p.adminComment}
          barColor={ACCENT.delivered}
          bgColor="#f0fdf4"
          titleColor="#15803d"
        />
      ) : null}

      <ButtonRow href={p.trackingUrl} label="View Delivery Details" color={ACCENT.delivered} />

      <P muted>
        Didn&rsquo;t receive your package, or is something not right? Contact us at{" "}
        {brand.supportEmail} and we&rsquo;ll make it right.
      </P>
    </EmailShell>
  );
}

export const DeliveredSample: DeliveredProps = {
  recipientName: "Jane Cooper",
  trackingNumber: "VL-8X2K-9P4M",
  trackingUrl: "https://velora.example.com/#track/VL-8X2K-9P4M",
  productLabel: "Server hardware — 2 rack-mounted units",
  destLabel: "London, United Kingdom",
  deliveredOn: "June 16, 2026 at 2:41 PM",
  senderName: "TechCorp Ltd",
  adminComment: "Signed for by J. Cooper. Thank you for shipping with Velora!",
};

// ─────────────────────────── 6. Shipment Exception / Delay ───────────────────────────

export interface ExceptionProps {
  recipientName: string;
  trackingNumber: string;
  trackingUrl: string;
  statusLabel: string;
  statusDescription: string;
  statusBg: string;
  statusText: string;
  stageLocation: string;
  adminComment: string;
  productLabel: string;
  originLabel: string;
  destLabel: string;
  estimatedDelivery: string;
}

export function ExceptionEmail(p: ExceptionProps) {
  return (
    <EmailShell preheader={`An update on shipment ${p.trackingNumber}`} accent={ACCENT.exception}>
      <Eyebrow>
        <span style={{ color: "#b45309" }}>Shipment Update</span>
      </Eyebrow>
      <H1>There&rsquo;s an update on your shipment</H1>
      <P>
        Hi {p.recipientName}, we want to keep you informed about your package{" "}
        <strong>{p.trackingNumber}</strong>.
      </P>

      <StatusBlock
        statusLabel={p.statusLabel}
        statusBg={p.statusBg}
        statusText={p.statusText}
        statusDescription={p.statusDescription}
        stageLocation={p.stageLocation}
      />

      {p.adminComment ? (
        <Callout
          title="What this means for you"
          body={p.adminComment}
          barColor={ACCENT.exception}
          bgColor="#fffbeb"
          titleColor="#b45309"
        />
      ) : null}

      <ButtonRow href={p.trackingUrl} label="Track Your Package" color={ACCENT.exception} />

      <FactsCard
        rows={[
          { label: "Product", value: p.productLabel },
          { label: "From", value: p.originLabel },
          { label: "To", value: p.destLabel },
          { label: "Estimated delivery", value: p.estimatedDelivery },
        ]}
      />

      <P muted>
        Our team is actively managing your shipment and we&rsquo;ll notify you as soon as there&rsquo;s
        more news. Questions? Contact us at {brand.supportEmail}.
      </P>
    </EmailShell>
  );
}

export const ExceptionSample: ExceptionProps = {
  recipientName: "Marie Dupont",
  trackingNumber: "VL-5A9C-7D3E",
  trackingUrl: "https://velora.example.com/#track/VL-5A9C-7D3E",
  statusLabel: "Delayed",
  statusDescription: "Delayed due to operational factors. A new estimate will follow.",
  statusBg: "#ffedd5",
  statusText: "#c2410c",
  stageLocation: "Paris, France",
  adminComment:
    "A regional carrier delay has pushed your delivery back by about 24 hours. No action is needed — we're already rerouting to recover the time.",
  productLabel: "Seasonal clothing collection — 3 boxes",
  originLabel: "New York, United States",
  destLabel: "Paris, France",
  estimatedDelivery: "June 19, 2026",
};
