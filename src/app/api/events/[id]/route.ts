import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { readDb, writeDb } from "@/lib/db";
import { parseEventInput } from "@/lib/event-input";

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const db = await readDb();
    const index = db.events.findIndex((e) => e.id === id);
    if (index === -1) {
      return NextResponse.json({ error: "Evento no encontrado" }, { status: 404 });
    }

    const parsed = parseEventInput(
      await request.json(),
      db.gallery.map((g) => g.id)
    );
    if (!parsed.ok) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }

    db.events[index] = { id, ...parsed.value };
    await writeDb(db);
    return NextResponse.json(db.events[index]);
  } catch {
    return NextResponse.json({ error: "Error al actualizar el evento" }, { status: 400 });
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
  const before = db.events.length;
  db.events = db.events.filter((e) => e.id !== id);

  if (db.events.length === before) {
    return NextResponse.json({ error: "Evento no encontrado" }, { status: 404 });
  }

  await writeDb(db);
  return NextResponse.json({ ok: true });
}
