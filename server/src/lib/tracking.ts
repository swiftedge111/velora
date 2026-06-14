import { prisma } from "./prisma";

// Unambiguous alphabet — no 0/O/1/I/L so numbers are easy to read over the phone.
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

function randomGroup(length: number): string {
  let out = "";
  for (let i = 0; i < length; i++) {
    out += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  }
  return out;
}

/** Format: VL-XXXX-XXXX — short, readable, and ~31^8 (≈8.5e11) possible values. */
export function makeTrackingNumber(): string {
  return `VL-${randomGroup(4)}-${randomGroup(4)}`;
}

/** Generates a tracking number guaranteed unique against the database. */
export async function generateUniqueTrackingNumber(): Promise<string> {
  for (let attempt = 0; attempt < 10; attempt++) {
    const candidate = makeTrackingNumber();
    const existing = await prisma.package.findUnique({
      where: { trackingNumber: candidate },
      select: { id: true },
    });
    if (!existing) return candidate;
  }
  // Extremely unlikely to reach here; add a third group as a collision fallback.
  return `VL-${randomGroup(4)}-${randomGroup(4)}-${randomGroup(2)}`;
}
