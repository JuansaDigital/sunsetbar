import { NextResponse } from "next/server";
import crypto from "crypto";
import { getAdminSession } from "@/lib/auth";
import { readDb, writeDb, type EventItem } from "@/lib/db";
import { visibleEvents } from "@/lib/events";
import { parseEventInput } from "@/lib/event-input";

export async function GET() {
  const db = await readDb();
  const session = await getAdminSession();
  // Admins see everything (including drafts and finished); the public only sees live/upcoming.
  const items = session ? db.events : visibleEvents(db.events, Date.now());
  return NextResponse.json(items);
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const db = await readDb();
    const parsed = parseEventInput(
      await request.json(),
      db.gallery.map((g) => g.id)
    );
    if (!parsed.ok) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }

    const entry: EventItem = { id: crypto.randomUUID(), ...parsed.value };
    db.events.push(entry);
    await writeDb(db);
    return NextResponse.json(entry, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Error al guardar el evento" }, { status: 400 });
  }
}
