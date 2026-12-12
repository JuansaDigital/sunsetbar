import { NextResponse } from "next/server";
import crypto from "crypto";
import { getAdminSession } from "@/lib/auth";
import { readDb, writeDb } from "@/lib/db";
import { computeMemberSummary } from "@/lib/loyalty";

export async function POST(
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
      amount?: number;
      note?: string;
      date?: string;
    };

    const amount = Number(body.amount);
    if (Number.isNaN(amount) || amount < 0) {
      return NextResponse.json(
        { error: "Ingresa un monto de consumo válido" },
        { status: 400 }
      );
    }

    const db = await readDb();
    const member = db.members.find((m) => m.id === id);
    if (!member) {
      return NextResponse.json({ error: "Afiliado no encontrado" }, { status: 404 });
    }

    member.visits.push({
      id: crypto.randomUUID(),
      amount: Math.round(amount),
      note: body.note?.trim() || undefined,
      date: body.date?.trim() || new Date().toISOString(),
    });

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
    return NextResponse.json({ error: "Error al registrar consumo" }, { status: 400 });
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { id } = await context.params;
  const { searchParams } = new URL(request.url);
  const visitId = searchParams.get("visitId");
  if (!visitId) {
    return NextResponse.json({ error: "visitId requerido" }, { status: 400 });
  }

  const db = await readDb();
  const member = db.members.find((m) => m.id === id);
  if (!member) {
    return NextResponse.json({ error: "Afiliado no encontrado" }, { status: 404 });
  }

  member.visits = member.visits.filter((v) => v.id !== visitId);
  await writeDb(db);
  return NextResponse.json(
    computeMemberSummary(
      member,
      db.loyaltySettings.rewards,
      db.loyaltySettings.levels
    )
  );
}
