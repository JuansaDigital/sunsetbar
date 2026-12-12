import crypto from "crypto";
import { cookies } from "next/headers";

export const SESSION_COOKIE = "sunset_admin_session";

const ADMIN_USER = process.env.ADMIN_USER || "admin";
const ADMIN_PASS = process.env.ADMIN_PASS || "sunset2026";
const AUTH_SECRET = process.env.AUTH_SECRET || "sunset-bar-santa-marta-secret-key-2026";

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function sign(payload: string): string {
  return crypto
    .createHmac("sha256", AUTH_SECRET)
    .update(payload)
    .digest("hex");
}

export function verifyCredentials(username: string, password: string): boolean {
  return safeEqual(username.trim(), ADMIN_USER) && safeEqual(password, ADMIN_PASS);
}

export function createSessionToken(username: string): string {
  const payload = Buffer.from(
    JSON.stringify({ u: username, exp: Date.now() + 1000 * 60 * 60 * 24 * 7 })
  ).toString("base64url");
  const signature = sign(payload);
  return `${payload}.${signature}`;
}

export function verifySessionToken(token: string | undefined): { username: string } | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, signature] = parts;
  const expected = sign(payload);
  if (!safeEqual(signature, expected)) return null;

  try {
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf-8")) as {
      u: string;
      exp: number;
    };
    if (Date.now() > decoded.exp) return null;
    return { username: decoded.u };
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<{ username: string } | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  return verifySessionToken(token);
}

export function isSafeHttpUrl(url: string, allowRelative = false): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (allowRelative && (trimmed.startsWith("/uploads/") || trimmed.startsWith("/images/"))) {
    return !trimmed.includes("..");
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}
