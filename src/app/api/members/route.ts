import { NextResponse } from "next/server";
import crypto from "crypto";
import { getAdminSession } from "@/lib/auth";
import { readDb, writeDb, type Member } from "@/lib/db";
import { computeMemberSummary, normalizeWhatsapp } from "@/lib/loyalty";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const db = await readDb();
  const summaries = db.members
    .map((m) =>
      computeMemberSummary(m, db.loyaltySettings.rewards, db.loyaltySettings.levels)
    )
    .sort((a, b) => b.visitCount - a.visitCount || b.totalSpent - a.totalSpent);

  return NextResponse.json(summaries);
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      name?: string;
      whatsapp?: string;
      nickname?: string;
    };
    const name = body.name?.trim();
    const whatsapp = normalizeWhatsapp(body.whatsapp ?? "");
    const nickname = body.nickname?.trim() || undefined;

    if (!name) {
      return NextResponse.json({ error: "El nombre es obligatorio" }, { status: 400 });
    }
    if (whatsapp.length < 10) {
      return NextResponse.json(
        { error: "Ingresa un número de WhatsApp válido (mínimo 10 dígitos)" },
        { status: 400 }
      );
    }

    const db = await readDb();
    const exists = db.members.find((m) => m.whatsapp === whatsapp);
    if (exists) {
      return NextResponse.json(
        { error: `Ya existe un afiliado registrado con ese WhatsApp (${exists.name})` },
        { status: 409 }
      );
    }

    const member: Member = {
      id: crypto.randomUUID(),
      name,
      whatsapp,
      nickname,
      createdAt: new Date().toISOString(),
      visits: [],
      redemptions: [],
    };

    db.members.push(member);
    await writeDb(db);

    return NextResponse.json(
      computeMemberSummary(
        member,
        db.loyaltySettings.rewards,
        db.loyaltySettings.levels
      ),
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Error al registrar el afiliado" }, { status: 400 });
  }
}
