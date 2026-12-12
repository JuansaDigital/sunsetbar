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
      rewardId?: string;
      note?: string;
    };

    const db = await readDb();
    const member = db.members.find((m) => m.id === id);
    if (!member) {
      return NextResponse.json({ error: "Afiliado no encontrado" }, { status: 404 });
    }

    const rule = db.loyaltySettings.rewards.find((r) => r.id === body.rewardId);
    if (!rule) {
      return NextResponse.json({ error: "Premio no encontrado" }, { status: 404 });
    }

    const summary = computeMemberSummary(
      member,
      db.loyaltySettings.rewards,
      db.loyaltySettings.levels
    );
    const status = summary.rewardsStatus.find((s) => s.rule.id === rule.id);
    if (!status || status.availableToRedeem <= 0) {
      return NextResponse.json(
        { error: "El afiliado aún no tiene este premio disponible para canjear" },
        { status: 400 }
      );
    }

    member.redemptions.push({
      id: crypto.randomUUID(),
      rewardId: rule.id,
      rewardTitle: rule.title,
      date: new Date().toISOString(),
      note: body.note?.trim() || undefined,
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
    return NextResponse.json({ error: "Error al canjear premio" }, { status: 400 });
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
  const redemptionId = searchParams.get("redemptionId");
  if (!redemptionId) {
    return NextResponse.json({ error: "redemptionId requerido" }, { status: 400 });
  }

  const db = await readDb();
  const member = db.members.find((m) => m.id === id);
  if (!member) {
    return NextResponse.json({ error: "Afiliado no encontrado" }, { status: 404 });
  }

  member.redemptions = member.redemptions.filter((r) => r.id !== redemptionId);
  await writeDb(db);
  return NextResponse.json(
    computeMemberSummary(
      member,
      db.loyaltySettings.rewards,
      db.loyaltySettings.levels
    )
  );
}
