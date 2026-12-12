import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { readDb, writeDb, type ChallengeConfig } from "@/lib/db";

export async function GET() {
  const db = await readDb();
  return NextResponse.json(db.challenge);
}

export async function PUT(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<ChallengeConfig>;
    const db = await readDb();
    const beerCategories = Array.isArray(body.beerCategories)
      ? body.beerCategories
          .map((c) => (typeof c === "string" ? c.trim().slice(0, 60) : ""))
          .filter(Boolean)
      : db.challenge.beerCategories;

    db.challenge = {
      badge: (body.badge?.trim() ?? db.challenge.badge).slice(0, 80),
      title: (body.title?.trim() || db.challenge.title).slice(0, 80),
      description: (body.description?.trim() ?? db.challenge.description).slice(0, 300),
      emptyMessage: (body.emptyMessage?.trim() ?? db.challenge.emptyMessage).slice(0, 120),
      beerCategories:
        beerCategories && beerCategories.length > 0
          ? beerCategories
          : ["Águila", "Club Colombia", "Corona"],
    };
    await writeDb(db);
    return NextResponse.json(db.challenge);
  } catch {
    return NextResponse.json(
      { error: "Error al guardar información del evento" },
      { status: 400 }
    );
  }
}
