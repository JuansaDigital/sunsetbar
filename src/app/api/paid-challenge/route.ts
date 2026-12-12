import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { readDb, writeDb, type ChallengeConfig } from "@/lib/db";

export async function GET() {
  const db = await readDb();
  return NextResponse.json(db.paidChallenge);
}

export async function PUT(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<ChallengeConfig>;
    const db = await readDb();
    db.paidChallenge = {
      badge: (body.badge?.trim() ?? db.paidChallenge.badge).slice(0, 80),
      title: (body.title?.trim() || db.paidChallenge.title).slice(0, 80),
      description: (body.description?.trim() ?? db.paidChallenge.description).slice(0, 300),
      emptyMessage: (body.emptyMessage?.trim() ?? db.paidChallenge.emptyMessage).slice(0, 120),
    };
    await writeDb(db);
    return NextResponse.json(db.paidChallenge);
  } catch {
    return NextResponse.json(
      { error: "Error al guardar información del evento pago" },
      { status: 400 }
    );
  }
}
