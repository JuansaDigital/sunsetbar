import { NextResponse } from "next/server";
import crypto from "crypto";
import { getAdminSession, isSafeHttpUrl } from "@/lib/auth";
import { readDb, writeDb, type Contestant } from "@/lib/db";

export async function GET() {
  const db = await readDb();
  const sorted = [...db.contestants].sort((a, b) => a.timeSeconds - b.timeSeconds);
  return NextResponse.json(sorted);
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<Contestant>;
    const name = body.name?.trim();
    const timeSeconds = Number(body.timeSeconds);
    const drink = body.drink?.trim() || "Cerveza 330ml";
    const nickname = body.nickname?.trim() || undefined;
    const eventDate = body.eventDate?.trim() || new Date().toISOString().slice(0, 10);
    const photoUrl = body.photoUrl?.trim() || undefined;

    if (!name || Number.isNaN(timeSeconds) || timeSeconds <= 0) {
      return NextResponse.json(
        { error: "Nombre y tiempo válido (en segundos) son requeridos" },
        { status: 400 }
      );
    }

    if (photoUrl && !isSafeHttpUrl(photoUrl, true)) {
      return NextResponse.json({ error: "URL de foto inválida" }, { status: 400 });
    }

    const db = await readDb();
    const entry: Contestant = {
      id: crypto.randomUUID(),
      name,
      nickname,
      timeSeconds: Number(timeSeconds.toFixed(3)),
      drink,
      eventDate,
      photoUrl,
    };

    db.contestants.push(entry);
    db.contestants.sort((a, b) => a.timeSeconds - b.timeSeconds);
    await writeDb(db);

    return NextResponse.json(entry, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Error al guardar el registro" }, { status: 400 });
  }
}
