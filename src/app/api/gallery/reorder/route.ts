import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { readDb, writeDb } from "@/lib/db";

export async function PUT(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { ids?: string[] };
    if (!Array.isArray(body.ids)) {
      return NextResponse.json({ error: "Lista de IDs requerida" }, { status: 400 });
    }

    const db = await readDb();
    const map = new Map(db.gallery.map((item) => [item.id, item]));
    const reordered = body.ids
      .map((id) => map.get(id))
      .filter((item): item is NonNullable<typeof item> => Boolean(item));

    // Append any items not in ids just in case
    for (const item of db.gallery) {
      if (!reordered.some((r) => r.id === item.id)) {
        reordered.push(item);
      }
    }

    db.gallery = reordered;
    await writeDb(db);
    return NextResponse.json(db.gallery);
  } catch {
    return NextResponse.json({ error: "Error al reordenar galería" }, { status: 400 });
  }
}
