import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { readDb, writeDb } from "@/lib/db";
import { computeMemberSummary } from "@/lib/loyalty";

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { memberIds?: string[] };
    const ids = Array.isArray(body.memberIds)
      ? body.memberIds.filter((id) => typeof id === "string" && id.trim())
      : [];

    if (ids.length === 0) {
      return NextResponse.json(
        { error: "Selecciona al menos un afiliado para restablecer" },
        { status: 400 }
      );
    }

    const idSet = new Set(ids);
    const db = await readDb();
    let resetCount = 0;

    for (const member of db.members) {
      if (idSet.has(member.id)) {
        member.visits = [];
        member.redemptions = [];
        resetCount++;
      }
    }

    if (resetCount === 0) {
      return NextResponse.json(
        { error: "No se encontraron los afiliados seleccionados" },
        { status: 404 }
      );
    }

    await writeDb(db);

    const summaries = db.members
      .map((m) =>
        computeMemberSummary(m, db.loyaltySettings.rewards, db.loyaltySettings.levels)
      )
      .sort((a, b) => b.visitCount - a.visitCount || b.totalSpent - a.totalSpent);

    return NextResponse.json({ resetCount, members: summaries });
  } catch {
    return NextResponse.json(
      { error: "Error al restablecer estadísticas" },
      { status: 400 }
    );
  }
}
