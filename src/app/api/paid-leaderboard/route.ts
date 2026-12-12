import { NextResponse } from "next/server";
import crypto from "crypto";
import { getAdminSession, isSafeHttpUrl } from "@/lib/auth";
import { readDb, writeDb, type PaidContestant } from "@/lib/db";

export async function GET() {
  const db = await readDb();
  const sorted = [...db.paidContestants].sort((a, b) => b.beersCount - a.beersCount);
  return NextResponse.json(sorted);
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<PaidContestant>;
    const name = body.name?.trim();
    const beersCount = Number(body.beersCount);
    const drink = body.drink?.trim() || "Cerveza 330ml";
    const nickname = body.nickname?.trim() || undefined;
    const eventDate = body.eventDate?.trim() || new Date().toISOString().slice(0, 10);
    const photoUrl = body.photoUrl?.trim() || undefined;

    if (!name || Number.isNaN(beersCount) || beersCount <= 0) {
      return NextResponse.json(
        { error: "Nombre y cantidad válida de cervezas son requeridos" },
        { status: 400 }
      );
    }

    if (photoUrl && !isSafeHttpUrl(photoUrl, true)) {
      return NextResponse.json({ error: "URL de foto inválida" }, { status: 400 });
    }

    const db = await readDb();
    const entry: PaidContestant = {
      id: crypto.randomUUID(),
      name,
      nickname,
      beersCount: Number(beersCount.toFixed(1)),
      drink,
      eventDate,
      photoUrl,
    };

    db.paidContestants.push(entry);
    db.paidContestants.sort((a, b) => b.beersCount - a.beersCount);
    await writeDb(db);

    return NextResponse.json(entry, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Error al guardar el registro" }, { status: 400 });
  }
}
