import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { readDb, writeDb } from "@/lib/db";
import { computeMemberSummary, normalizeWhatsapp } from "@/lib/loyalty";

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
    const body = (await request.json()) as {
      name?: string;
      whatsapp?: string;
      nickname?: string;
    };

    const db = await readDb();
    const member = db.members.find((m) => m.id === id);
    if (!member) {
      return NextResponse.json({ error: "Afiliado no encontrado" }, { status: 404 });
    }

    if (typeof body.name === "string" && body.name.trim()) {
      member.name = body.name.trim();
    }
    if (typeof body.nickname === "string") {
      member.nickname = body.nickname.trim() || undefined;
    }
    if (typeof body.whatsapp === "string" && body.whatsapp.trim()) {
      const normalized = normalizeWhatsapp(body.whatsapp);
      if (normalized.length < 10) {
        return NextResponse.json({ error: "WhatsApp inválido" }, { status: 400 });
      }
      const duplicate = db.members.find((m) => m.id !== id && m.whatsapp === normalized);
      if (duplicate) {
        return NextResponse.json(
          { error: `Ese WhatsApp ya pertenece a ${duplicate.name}` },
          { status: 409 }
        );
      }
      member.whatsapp = normalized;
    }

    await writeDb(db);
    return NextResponse.json(
      computeMemberSummary(
        member,
        db.loyaltySettings.rewards,
        db.loyaltySettings.levels
      )
    );
  } catch {
    return NextResponse.json({ error: "Error al actualizar afiliado" }, { status: 400 });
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
  const prevLen = db.members.length;
  db.members = db.members.filter((m) => m.id !== id);
  if (db.members.length === prevLen) {
    return NextResponse.json({ error: "Afiliado no encontrado" }, { status: 404 });
  }

  await writeDb(db);
  return NextResponse.json({ ok: true });
}
