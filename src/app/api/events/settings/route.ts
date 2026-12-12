import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { readDb, writeDb, type EventsSettings } from "@/lib/db";

export async function GET() {
  const db = await readDb();
  return NextResponse.json(db.eventsSettings);
}

export async function PUT(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<EventsSettings>;
    const db = await readDb();
    db.eventsSettings = {
      enabled:
        typeof body.enabled === "boolean" ? body.enabled : db.eventsSettings.enabled,
      title: (body.title?.trim() || db.eventsSettings.title).slice(0, 80),
      subtitle: (body.subtitle?.trim() ?? db.eventsSettings.subtitle).slice(0, 200),
    };
    await writeDb(db);
    return NextResponse.json(db.eventsSettings);
  } catch {
    return NextResponse.json(
      { error: "Error al guardar la configuración de eventos" },
      { status: 400 }
    );
  }
}
