import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { readDb, writeDb } from "@/lib/db";

export async function PUT(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { ids?: string[] };
    if (!Array.isArray(body.ids)) {
      return NextResponse.json({ error: "Lista de IDs requerida" }, { status: 400 });
    }

    const db = await readDb();
    const map = new Map(db.events.map((ev) => [ev.id, ev]));
    const reordered = body.ids
      .map((id) => map.get(id))
      .filter((ev): ev is NonNullable<typeof ev> => Boolean(ev));

    for (const ev of db.events) {
      if (!reordered.some((r) => r.id === ev.id)) {
        reordered.push(ev);
      }
    }

    db.events = reordered;
    await writeDb(db);
    return NextResponse.json(db.events);
  } catch {
    return NextResponse.json({ error: "Error al reordenar eventos" }, { status: 400 });
  }
}
