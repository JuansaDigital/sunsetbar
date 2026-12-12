import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { readDb, writeDb } from "@/lib/db";

function norm(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const body = (await request.json().catch(() => ({}))) as {
      beerCategory?: string;
    };
    const filterCat = body.beerCategory?.trim();
    const db = await readDb();
    let resetCount = 0;

    for (const c of db.contestants) {
      const matches =
        !filterCat ||
        filterCat === "all" ||
        norm(c.drink).includes(norm(filterCat));
      if (matches && c.timeSeconds > 0) {
        c.timeSeconds = 0;
        resetCount++;
      }
    }

    await writeDb(db);
    return NextResponse.json({ ok: true, resetCount });
  } catch {
    return NextResponse.json(
      { error: "Error al reiniciar los tiempos" },
      { status: 400 }
    );
  }
}
