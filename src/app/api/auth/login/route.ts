import { NextResponse } from "next/server";
import { createSessionToken, SESSION_COOKIE, verifyCredentials } from "@/lib/auth";

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const attemptsMap = new Map<string, { count: number; resetAt: number }>();

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") || "local";
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const now = Date.now();
  const record = attemptsMap.get(ip);

  if (record && now < record.resetAt && record.count >= MAX_ATTEMPTS) {
    return NextResponse.json(
      { error: "Demasiados intentos fallidos. Intenta de nuevo en 15 minutos." },
      { status: 429 }
    );
  }

  try {
    const body = (await request.json()) as { username?: string; password?: string };
    const username = body.username ?? "";
    const password = body.password ?? "";

    if (!verifyCredentials(username, password)) {
      const nextCount = record && now < record.resetAt ? record.count + 1 : 1;
      attemptsMap.set(ip, { count: nextCount, resetAt: now + WINDOW_MS });
      return NextResponse.json(
        { error: "Usuario o contraseña incorrectos" },
        { status: 401 }
      );
    }

    attemptsMap.delete(ip);
    const token = createSessionToken(username);
    const response = NextResponse.json({ ok: true, username });
    response.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch {
    return NextResponse.json({ error: "Solicitud inválida" }, { status: 400 });
  }
}
