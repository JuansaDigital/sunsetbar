import { NextResponse } from "next/server";
import { getAdminSession, isSafeHttpUrl } from "@/lib/auth";
import { readDb, writeDb, type GalleryItem } from "@/lib/db";

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = (await request.json()) as Partial<GalleryItem>;
    const db = await readDb();
    const index = db.gallery.findIndex((g) => g.id === id);

    if (index === -1) {
      return NextResponse.json({ error: "Elemento no encontrado" }, { status: 404 });
    }

    const existing = db.gallery[index];
    const url = (body.url ?? existing.url).trim().slice(0, 500);
    const mobileUrl =
      body.mobileUrl !== undefined
        ? body.mobileUrl.trim().slice(0, 500) || undefined
        : existing.mobileUrl;

    if (!url || !isSafeHttpUrl(url, true)) {
      return NextResponse.json({ error: "URL horizontal inválida" }, { status: 400 });
    }
    if (mobileUrl && !isSafeHttpUrl(mobileUrl, true)) {
      return NextResponse.json({ error: "URL vertical para móvil inválida" }, { status: 400 });
    }

    db.gallery[index] = {
      ...existing,
      title: (body.title ?? existing.title).trim().slice(0, 100) || existing.title,
      subtitle: (body.subtitle ?? existing.subtitle).trim().slice(0, 300),
      date: (body.date ?? existing.date).trim().slice(0, 60),
      tag: (body.tag ?? existing.tag).trim().slice(0, 40),
      type: body.type === "video" || body.type === "image" ? body.type : existing.type,
      url,
      mobileUrl,
    };

    await writeDb(db);
    return NextResponse.json(db.gallery[index]);
  } catch {
    return NextResponse.json({ error: "Error al actualizar evento" }, { status: 400 });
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
  const before = db.gallery.length;
  db.gallery = db.gallery.filter((g) => g.id !== id);

  if (db.gallery.length === before) {
    return NextResponse.json({ error: "Elemento no encontrado" }, { status: 404 });
  }

  await writeDb(db);
  return NextResponse.json({ ok: true });
}
