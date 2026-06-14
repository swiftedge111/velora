import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/prisma";
import { env } from "../src/lib/env";

const DAY = 86_400_000;

async function seedAdmin() {
  const passwordHash = await bcrypt.hash(env.admin.password, 12);
  const admin = await prisma.admin.upsert({
    where: { email: env.admin.email },
    update: { passwordHash, name: env.admin.name },
    create: { email: env.admin.email, passwordHash, name: env.admin.name },
  });
  console.log(`✓ Admin ready: ${admin.email}`);
  console.log(`  Sign in with the email above and the ADMIN_PASSWORD from your .env.`);
}

async function seedSamplePackages() {
  if (!env.seedSamplePackages) return;

  const existing = await prisma.package.count();
  if (existing > 0) {
    console.log(`• Skipping sample packages (${existing} already in the database).`);
    return;
  }

  const now = Date.now();
  const iso = (offsetDays: number) => new Date(now - offsetDays * DAY);

  await prisma.package.create({
    data: {
      trackingNumber: "VL-8X2K-9P4M",
      senderName: "TechCorp Ltd",
      senderEmail: "shipping@techcorp.com",
      senderPhone: "+1 415 555 0101",
      senderAddress: "123 Market St",
      senderCity: "San Francisco",
      senderCountry: "United States",
      recipientName: "Jane Cooper",
      recipientEmail: "jane@example.com",
      recipientPhone: "+44 20 7123 4567",
      recipientAddress: "45 Oxford Street",
      recipientCity: "London",
      recipientCountry: "United Kingdom",
      category: "Electronics",
      description: "Server hardware — 2 rack-mounted units",
      weight: "45 kg",
      dimensions: "120 × 80 × 60 cm",
      declaredValue: 12500,
      estimatedDelivery: iso(-1),
      senderNote: "Hi Jane — these are the replacement units for the data centre. Please sign on arrival.",
      adminComment: "Delivered and signed for. No further action needed.",
      internalNote: "VIP client. Insurance certificate on file.",
      events: {
        create: [
          { status: "Registered", location: "San Francisco, US", occurredAt: iso(6) },
          { status: "Picked Up", location: "San Francisco, US", occurredAt: iso(5.7) },
          { status: "In Flight", note: "Departed SFO on flight to LHR.", location: "San Francisco, US", occurredAt: iso(4) },
          { status: "Customs Cleared", location: "London, UK", occurredAt: iso(2.5) },
          { status: "Out for Delivery", location: "London, UK", occurredAt: iso(1.3) },
          { status: "Delivered", note: "Signed for by J. Cooper.", location: "London, UK", occurredAt: iso(1) },
        ],
      },
    },
  });

  await prisma.package.create({
    data: {
      trackingNumber: "VL-3F7B-2H1N",
      senderName: "MediSupply GmbH",
      senderEmail: "export@medisupply.de",
      senderPhone: "+49 30 1234 5678",
      senderAddress: "Industriestr. 12",
      senderCity: "Berlin",
      senderCountry: "Germany",
      recipientName: "Dr. Sarah Chen",
      recipientEmail: "schen@hospital.sg",
      recipientPhone: "+65 6789 0123",
      recipientAddress: "1 Hospital Drive",
      recipientCity: "Singapore",
      recipientCountry: "Singapore",
      category: "Medical Supplies",
      description: "Medical diagnostic equipment",
      weight: "28 kg",
      dimensions: "90 × 60 × 45 cm",
      declaredValue: 38000,
      estimatedDelivery: iso(-2),
      senderNote: "Temperature-sensitive — keep between 15–25°C at all times.",
      adminComment:
        "Customs is holding this shipment pending an import permit. Please email a copy of your facility's import licence to clearance@velora.com so we can release it.",
      internalNote: "Awaiting import permit from recipient. Chase in 24h if no response.",
      events: {
        create: [
          { status: "Registered", location: "Berlin, DE", occurredAt: iso(3) },
          { status: "Picked Up", location: "Berlin, DE", occurredAt: iso(2.7) },
          { status: "In Flight", location: "Frankfurt, DE", occurredAt: iso(2) },
          { status: "Arrived in Destination Country", location: "Singapore", occurredAt: iso(1.4) },
          {
            status: "Customs Hold",
            note: "Import permit required before release. See instructions above.",
            location: "Singapore",
            occurredAt: iso(1),
          },
        ],
      },
    },
  });

  await prisma.package.create({
    data: {
      trackingNumber: "VL-7K2M-4R8T",
      senderName: "AutoParts Global",
      senderEmail: "sales@autopartsglobal.jp",
      senderPhone: "+81 3 1234 5678",
      senderAddress: "1-2-3 Shibuya",
      senderCity: "Tokyo",
      senderCountry: "Japan",
      recipientName: "Carlos Rivera",
      recipientEmail: "crivera@garage.mx",
      recipientPhone: "+52 55 1234 5678",
      recipientAddress: "Av. Reforma 500",
      recipientCity: "Mexico City",
      recipientCountry: "Mexico",
      category: "Automotive",
      description: "Engine components — crankshaft & pistons",
      weight: "62 kg",
      dimensions: "100 × 50 × 50 cm",
      declaredValue: 8500,
      estimatedDelivery: iso(-1),
      senderNote: "Heavy item — a lift gate will be needed at delivery.",
      adminComment: "Your parcel is in transit and on schedule. We'll notify you when it's out for delivery.",
      internalNote: "Arrange lift-gate vehicle for final mile.",
      events: {
        create: [
          { status: "Registered", location: "Tokyo, JP", occurredAt: iso(7) },
          { status: "Picked Up", location: "Tokyo, JP", occurredAt: iso(6) },
          { status: "Departed Origin Facility", location: "Tokyo, JP", occurredAt: iso(5) },
          { status: "In Transit", note: "On vessel to Manzanillo.", location: "Pacific Ocean", occurredAt: iso(2) },
        ],
      },
    },
  });

  console.log("✓ Seeded 3 sample packages with timelines.");
}

async function main() {
  await seedAdmin();
  await seedSamplePackages();
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
