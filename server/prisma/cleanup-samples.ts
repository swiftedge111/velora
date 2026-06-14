import { prisma } from "../src/lib/prisma";
import { env } from "../src/lib/env";

// The hardcoded demo packages from seed.ts. Real packages use random
// VL-XXXX-XXXX numbers, so deleting these exact ones can't touch real data.
const SAMPLE_TRACKING = ["VL-8X2K-9P4M", "VL-3F7B-2H1N", "VL-7K2M-4R8T"];

async function main() {
  const host = env.databaseUrl.replace(/\/\/[^@]*@/, "//***:***@").replace(/\?.*/, "");
  console.log("Connected to:", host);

  const before = await prisma.package.findMany({ select: { trackingNumber: true } });
  console.log(`Packages before (${before.length}):`, before.map((p) => p.trackingNumber).join(", ") || "(none)");

  const result = await prisma.package.deleteMany({
    where: { trackingNumber: { in: SAMPLE_TRACKING } },
  });
  console.log(`Deleted ${result.count} demo package(s) — their timeline events cascade-deleted.`);

  const after = await prisma.package.findMany({ select: { trackingNumber: true } });
  console.log(`Packages after (${after.length}):`, after.map((p) => p.trackingNumber).join(", ") || "(none)");
}

main()
  .catch((e) => {
    console.error("Cleanup failed:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
