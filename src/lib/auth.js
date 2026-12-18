import { createHash, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/session";

export function verifyDemoPassword(input) {
  const expected = process.env.DEMO_PASSWORD;
  if (!expected || typeof input !== "string") return false;
  const inputDigest = createHash("sha256").update(input).digest();
  const expectedDigest = createHash("sha256").update(expected).digest();
  return timingSafeEqual(inputDigest, expectedDigest);
}

export async function getSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export async function requireRole(role) {
  const session = await getSession();
  if (!session) return { session: null, status: 401 };
  if (role && session.role !== role) return { session: null, status: 403 };
  return { session, status: 200 };
}
