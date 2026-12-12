import { NextResponse } from "next/server";
import { getAdminSession, isSafeHttpUrl } from "@/lib/auth";
import { readDb, writeDb, type Contestant } from "@/lib/db";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = (await request.json()) as Partial<Contestant>;
    const db = await readDb();
    const contestant = db.contestants.find((c) => c.id === id);

    if (!contestant) {
      return NextResponse.json({ error: "Concursante no encontrado" }, { status: 404 });
    }

    if (typeof body.name === "string" && body.name.trim()) {
      contestant.name = body.name.trim();
    }
    if (typeof body.nickname === "string") {
      contestant.nickname = body.nickname.trim() || undefined;
    }
    if (body.timeSeconds !== undefined) {
      const t = Number(body.timeSeconds);
      if (Number.isNaN(t) || t < 0) {
        return NextResponse.json({ error: "Tiempo inválido" }, { status: 400 });
      }
      contestant.timeSeconds = Number(t.toFixed(3));
    }
    if (typeof body.drink === "string" && body.drink.trim()) {
      contestant.drink = body.drink.trim();
    }
    if (typeof body.eventDate === "string" && body.eventDate.trim()) {
      contestant.eventDate = body.eventDate.trim();
    }
    if (body.photoUrl !== undefined) {
      const p = body.photoUrl?.trim() || undefined;
      if (p && !isSafeHttpUrl(p, true)) {
        return NextResponse.json({ error: "URL de foto inválida" }, { status: 400 });
      }
      contestant.photoUrl = p;
    }

    db.contestants.sort((a, b) => a.timeSeconds - b.timeSeconds);
    await writeDb(db);
    return NextResponse.json(contestant);
  } catch {
    return NextResponse.json({ error: "Error al actualizar concursante" }, { status: 400 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { id } = await context.params;
  const db = await readDb();
  const before = db.contestants.length;
  db.contestants = db.contestants.filter((c) => c.id !== id);

  if (db.contestants.length === before) {
    return NextResponse.json({ error: "Concursante no encontrado" }, { status: 404 });
  }

  await writeDb(db);
  return NextResponse.json({ ok: true });
}
