import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { readDb, writeDb, type StopwatchConfig } from "@/lib/db";

export async function GET() {
  const db = await readDb();
  return NextResponse.json(db.stopwatch);
}

export async function PUT(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<StopwatchConfig>;
    const seconds = Number(body.countdownSeconds);
    const countdownSeconds =
      !Number.isNaN(seconds) && seconds >= 5 && seconds <= 3600 ? Math.round(seconds) : 60;

    const db = await readDb();
    db.stopwatch = {
      enabled: typeof body.enabled === "boolean" ? body.enabled : db.stopwatch.enabled,
      defaultMode:
        body.defaultMode === "countdown" || body.defaultMode === "stopwatch"
          ? body.defaultMode
          : db.stopwatch.defaultMode,
      countdownSeconds,
      stopwatchLabel: (body.stopwatchLabel?.trim() || db.stopwatch.stopwatchLabel).slice(0, 60),
      countdownLabel: (body.countdownLabel?.trim() || db.stopwatch.countdownLabel).slice(0, 60),
    };
    await writeDb(db);
    return NextResponse.json(db.stopwatch);
  } catch {
    return NextResponse.json(
      { error: "Error al guardar configuración del cronómetro" },
      { status: 400 }
    );
  }
}
