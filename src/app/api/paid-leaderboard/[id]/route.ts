import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { readDb, writeDb } from "@/lib/db";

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
  const before = db.paidContestants.length;
  db.paidContestants = db.paidContestants.filter((c) => c.id !== id);

  if (db.paidContestants.length === before) {
    return NextResponse.json({ error: "Concursante no encontrado" }, { status: 404 });
  }

  await writeDb(db);
  return NextResponse.json({ ok: true });
}
