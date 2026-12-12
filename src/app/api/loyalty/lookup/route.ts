import { NextResponse } from "next/server";
import { readDb } from "@/lib/db";
import { computeMemberSummary, normalizeWhatsapp } from "@/lib/loyalty";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { whatsapp?: string };
    const normalized = normalizeWhatsapp(body.whatsapp ?? "");

    if (normalized.length < 10) {
      return NextResponse.json(
        { error: "Ingresa tu número de WhatsApp completo (10 dígitos)" },
        { status: 400 }
      );
    }

    const db = await readDb();
    const member = db.members.find((m) => m.whatsapp === normalized);

    if (!member) {
      return NextResponse.json(
        {
          error:
            "No encontramos ese WhatsApp en el Club de Afiliados. Pide en barra que te registren en tu próxima visita.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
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
    });
  } catch {
    return NextResponse.json({ error: "Error al consultar tu cuenta" }, { status: 400 });
  }
}
