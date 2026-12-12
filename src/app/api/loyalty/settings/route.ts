import { NextResponse } from "next/server";
import crypto from "crypto";
import { getAdminSession } from "@/lib/auth";
import {
  readDb,
  writeDb,
  type LoyaltySettings,
  type MemberLevelDefinition,
  type RewardRule,
} from "@/lib/db";

export async function GET() {
  const db = await readDb();
  return NextResponse.json(db.loyaltySettings);
}

export async function PUT(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<LoyaltySettings>;
    const db = await readDb();

    const sanitizedRewards: RewardRule[] = Array.isArray(body.rewards)
      ? body.rewards
          .filter((r) => r && typeof r.title === "string" && r.title.trim())
          .map((r) => ({
            id: r.id?.trim() || `rw-${crypto.randomBytes(4).toString("hex")}`,
            title: r.title.trim(),
            description: (r.description ?? "").trim(),
            type: r.type === "spend" ? "spend" : "visits",
            threshold: Math.max(1, Math.round(Number(r.threshold) || 1)),
            active: typeof r.active === "boolean" ? r.active : true,
            repeatable: typeof r.repeatable === "boolean" ? r.repeatable : true,
          }))
      : db.loyaltySettings.rewards;

    const sanitizedLevels: MemberLevelDefinition[] =
      Array.isArray(body.levels) && body.levels.length > 0
        ? body.levels
            .filter((l) => l && typeof l.name === "string" && l.name.trim())
            .map((l) => ({
              id: l.id?.trim() || `lvl-${crypto.randomBytes(4).toString("hex")}`,
              name: l.name.trim(),
              minVisits: Math.max(0, Math.round(Number(l.minVisits) || 0)),
              minSpend: Math.max(0, Math.round(Number(l.minSpend) || 0)),
              description: (l.description ?? "").trim(),
              color:
                l.color?.trim() ||
                "text-orange-300 border-orange-500/40 bg-orange-500/10",
            }))
            .sort((a, b) => a.minVisits - b.minVisits || a.minSpend - b.minSpend)
        : db.loyaltySettings.levels;

    db.loyaltySettings = {
      enabled:
        typeof body.enabled === "boolean" ? body.enabled : db.loyaltySettings.enabled,
      title: body.title?.trim() || db.loyaltySettings.title,
      subtitle: body.subtitle?.trim() ?? db.loyaltySettings.subtitle,
      rewards: sanitizedRewards,
      levels: sanitizedLevels.length > 0 ? sanitizedLevels : db.loyaltySettings.levels,
    };

    await writeDb(db);
    return NextResponse.json(db.loyaltySettings);
  } catch {
    return NextResponse.json(
      { error: "Error al guardar la configuración de afiliados" },
      { status: 400 }
    );
  }
}
