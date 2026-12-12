import { NextResponse } from "next/server";
import crypto from "crypto";
import { readDb, writeDb, type Member } from "@/lib/db";
import { computeMemberSummary, normalizeWhatsapp } from "@/lib/loyalty";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string;
      whatsapp?: string;
      nickname?: string;
    };

    const name = body.name?.trim();
    const whatsapp = normalizeWhatsapp(body.whatsapp ?? "");
    const nickname = body.nickname?.trim() || undefined;

    if (!name || name.length < 2) {
      return NextResponse.json(
        { error: "Ingresa tu nombre completo" },
        { status: 400 }
      );
    }

    if (whatsapp.length < 10) {
      return NextResponse.json(
        { error: "Ingresa tu número de WhatsApp completo (mínimo 10 dígitos)" },
        { status: 400 }
      );
    }

    const db = await readDb();
    const existing = db.members.find((m) => m.whatsapp === whatsapp);
    if (existing) {
      return NextResponse.json(
        {
          error:
            "Este WhatsApp ya está registrado en el Club. Usa la pestaña 'Ya soy afiliado' para ver tu tarjeta.",
        },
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
      {
        settings: {
          title: db.loyaltySettings.title,
          subtitle: db.loyaltySettings.subtitle,
          levels: db.loyaltySettings.levels,
        },
        member: computeMemberSummary(
          member,
          db.loyaltySettings.rewards,
          db.loyaltySettings.levels
        ),
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "No se pudo completar el registro. Intenta nuevamente." },
      { status: 400 }
    );
  }
}
