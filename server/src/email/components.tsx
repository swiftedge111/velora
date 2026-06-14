import {
  Html,
  Head,
  Body,
  Container,
  Section,
  Text,
  Button,
  Hr,
  Link,
  Preview,
} from "@react-email/components";
import * as React from "react";
import { PALETTE, brand } from "./brand";

const FONT =
  "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

const styles: Record<string, React.CSSProperties> = {
  body: {
    backgroundColor: PALETTE.bg,
    margin: 0,
    padding: "24px 0",
    fontFamily: FONT,
    WebkitFontSmoothing: "antialiased",
  },
  card: {
    width: "100%",
    maxWidth: "600px",
    margin: "0 auto",
    backgroundColor: PALETTE.card,
    borderRadius: "16px",
    border: `1px solid ${PALETTE.border}`,
    overflow: "hidden",
  },
  headerPad: { padding: "28px 32px 4px" },
  contentPad: { padding: "8px 32px 32px" },
  badgeCell: {
    width: "38px",
    height: "38px",
    backgroundColor: PALETTE.primary,
    color: "#ffffff",
    borderRadius: "10px",
    fontWeight: 800,
    fontSize: "19px",
    textAlign: "center",
    verticalAlign: "middle",
    fontFamily: FONT,
  },
  wordmark: { fontSize: "19px", fontWeight: 800, color: PALETTE.ink, fontFamily: FONT },
  eyebrow: {
    fontSize: "12px",
    fontWeight: 700,
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    color: PALETTE.primary,
    margin: "0 0 8px",
  },
  h1: { fontSize: "24px", lineHeight: "32px", fontWeight: 800, color: PALETTE.ink, margin: "0 0 12px" },
  p: { fontSize: "15px", lineHeight: "24px", color: PALETTE.body, margin: "0 0 16px" },
  pMuted: { fontSize: "13px", lineHeight: "21px", color: PALETTE.muted, margin: "0 0 8px" },
  footerWrap: { width: "100%", maxWidth: "600px", margin: "0 auto", padding: "20px 32px" },
  footerText: { fontSize: "12px", lineHeight: "19px", color: PALETTE.faint, margin: "0 0 4px" },
  btn: {
    backgroundColor: PALETTE.primary,
    color: "#ffffff",
    fontSize: "15px",
    fontWeight: 700,
    textDecoration: "none",
    padding: "13px 26px",
    borderRadius: "10px",
    display: "inline-block",
    fontFamily: FONT,
  },
};

export function Wordmark() {
  return (
    <table role="presentation" cellPadding={0} cellSpacing={0} border={0}>
      <tbody>
        <tr>
          <td style={styles.badgeCell}>V</td>
          <td style={{ paddingLeft: "10px", verticalAlign: "middle" }}>
            <span style={styles.wordmark}>{brand.companyName}</span>
          </td>
        </tr>
      </tbody>
    </table>
  );
}

export function Eyebrow({ children }: { children: React.ReactNode }) {
  return <Text style={styles.eyebrow}>{children}</Text>;
}
export function H1({ children }: { children: React.ReactNode }) {
  return <Text style={styles.h1}>{children}</Text>;
}
export function P({ children, muted }: { children: React.ReactNode; muted?: boolean }) {
  return <Text style={muted ? styles.pMuted : styles.p}>{children}</Text>;
}

export function StatusPill({ label, bg, text }: { label: string; bg: string; text: string }) {
  return (
    <span
      style={{
        display: "inline-block",
        backgroundColor: bg,
        color: text,
        fontSize: "13px",
        fontWeight: 700,
        padding: "5px 12px",
        borderRadius: "999px",
        fontFamily: FONT,
      }}
    >
      {label}
    </span>
  );
}

export function CtaButton({ href, label, color }: { href: string; label: string; color?: string }) {
  return (
    <Button href={href} style={{ ...styles.btn, backgroundColor: color || PALETTE.primary }}>
      {label}
    </Button>
  );
}

/** Big highlighted tracking number with a one-line instruction. */
export function TrackingBlock({
  trackingNumber,
  siteHost,
}: {
  trackingNumber: string;
  siteHost: string;
}) {
  return (
    <Section
      style={{
        backgroundColor: PALETTE.primaryLight,
        border: `1px solid #dbeafe`,
        borderRadius: "12px",
        padding: "18px 20px",
        textAlign: "center",
        margin: "0 0 8px",
      }}
    >
      <Text
        style={{
          fontSize: "11px",
          fontWeight: 700,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          color: PALETTE.muted,
          margin: "0 0 6px",
        }}
      >
        Your Tracking Number
      </Text>
      <Text
        style={{
          fontSize: "26px",
          fontWeight: 800,
          letterSpacing: "0.04em",
          color: PALETTE.primaryDark,
          fontFamily: "'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace",
          margin: "0 0 6px",
        }}
      >
        {trackingNumber}
      </Text>
      <Text style={{ fontSize: "12px", color: PALETTE.muted, margin: 0 }}>
        Track it anytime at {siteHost}
      </Text>
    </Section>
  );
}

/** Bordered card listing label/value facts about the shipment. */
export function FactsCard({ rows }: { rows: { label: string; value: string }[] }) {
  return (
    <Section
      style={{
        border: `1px solid ${PALETTE.border}`,
        borderRadius: "12px",
        padding: "6px 18px",
        margin: "4px 0 20px",
      }}
    >
      <table role="presentation" width="100%" cellPadding={0} cellSpacing={0} border={0}>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              <td
                style={{
                  fontSize: "13px",
                  color: PALETTE.muted,
                  padding: "10px 0",
                  borderBottom: i < rows.length - 1 ? `1px solid ${PALETTE.borderLight}` : "none",
                  verticalAlign: "top",
                  width: "38%",
                  fontFamily: FONT,
                }}
              >
                {r.label}
              </td>
              <td
                style={{
                  fontSize: "14px",
                  color: PALETTE.ink,
                  fontWeight: 600,
                  padding: "10px 0",
                  borderBottom: i < rows.length - 1 ? `1px solid ${PALETTE.borderLight}` : "none",
                  textAlign: "right",
                  verticalAlign: "top",
                  fontFamily: FONT,
                }}
              >
                {r.value}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Section>
  );
}

/** A coloured left-bordered callout for a note / message / required action. */
export function Callout({
  title,
  body,
  barColor,
  bgColor,
  titleColor,
}: {
  title: string;
  body: string;
  barColor: string;
  bgColor: string;
  titleColor: string;
}) {
  return (
    <Section
      style={{
        backgroundColor: bgColor,
        borderLeft: `4px solid ${barColor}`,
        borderRadius: "10px",
        padding: "14px 18px",
        margin: "0 0 20px",
      }}
    >
      <Text style={{ fontSize: "13px", fontWeight: 700, color: titleColor, margin: "0 0 4px" }}>
        {title}
      </Text>
      <Text style={{ fontSize: "14px", lineHeight: "22px", color: PALETTE.body, margin: 0 }}>
        {body}
      </Text>
    </Section>
  );
}

/** Full email shell: header + content + footer. `accent` colours the top edge. */
export function EmailShell({
  preheader,
  accent,
  children,
}: {
  preheader: string;
  accent?: string;
  children: React.ReactNode;
}) {
  return (
    <Html>
      <Head />
      <Preview>{preheader}</Preview>
      <Body style={styles.body}>
        <Container style={{ ...styles.card, borderTop: `4px solid ${accent || PALETTE.primary}` }}>
          <Section style={styles.headerPad}>
            <Wordmark />
          </Section>
          <Section style={styles.contentPad}>{children}</Section>
        </Container>

        <Container style={styles.footerWrap}>
          <Hr style={{ borderColor: PALETTE.border, margin: "0 0 16px" }} />
          <Text style={styles.footerText}>
            {brand.companyName} — International Consignment &amp; Logistics
          </Text>
          <Text style={styles.footerText}>{brand.companyAddress}</Text>
          <Text style={styles.footerText}>
            Questions? Contact us at{" "}
            <Link href={`mailto:${brand.supportEmail}`} style={{ color: PALETTE.primary }}>
              {brand.supportEmail}
            </Link>
          </Text>
          <Text style={{ ...styles.footerText, marginTop: "8px", color: "#b6c0cc" }}>
            You received this email because a shipment was registered to your address with{" "}
            {brand.companyName}.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

export const emailStyles = styles;
