import { NextResponse } from "next/server";
import crypto from "crypto";
import { getAdminSession, isSafeHttpUrl } from "@/lib/auth";
import { readDb, writeDb, type GalleryItem } from "@/lib/db";

export async function GET() {
  const db = await readDb();
  return NextResponse.json(db.gallery);
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<GalleryItem>;
    const title = body.title?.trim().slice(0, 100);
    const url = body.url?.trim().slice(0, 500);
    const mobileUrl = body.mobileUrl?.trim().slice(0, 500) || undefined;
    const type = body.type === "video" ? "video" : "image";

    if (!title || !url || !isSafeHttpUrl(url, true)) {
      return NextResponse.json(
        { error: "Título y URL válida (https:// o archivo subido) son requeridos" },
        { status: 400 }
      );
    }

    if (mobileUrl && !isSafeHttpUrl(mobileUrl, true)) {
      return NextResponse.json(
        { error: "La URL vertical para móvil no es válida" },
        { status: 400 }
      );
    }

    const db = await readDb();
    const item: GalleryItem = {
      id: crypto.randomUUID(),
      title,
      subtitle: (body.subtitle?.trim() || "").slice(0, 300),
      date: (body.date?.trim() || "").slice(0, 60),
      type,
      url,
      mobileUrl,
      tag: (body.tag?.trim() || "").slice(0, 40),
    };

    db.gallery.unshift(item);
    await writeDb(db);
    return NextResponse.json(item, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Error al agregar a la galería" }, { status: 400 });
  }
}
