import { NextResponse } from "next/server";
import { getAdminSession, isSafeHttpUrl } from "@/lib/auth";
import { readDb, writeDb, type BannerConfig } from "@/lib/db";

export async function GET() {
  const db = await readDb();
  return NextResponse.json(db.banner);
}

export async function PUT(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<BannerConfig>;
    if (body.whatsappUrl && !isSafeHttpUrl(body.whatsappUrl)) {
      return NextResponse.json(
        { error: "La URL de WhatsApp debe comenzar con https:// o http://" },
        { status: 400 }
      );
    }

    const db = await readDb();
    db.banner = {
      marqueeText: (body.marqueeText?.trim() ?? db.banner.marqueeText).slice(0, 300),
      address: (body.address?.trim() ?? db.banner.address).slice(0, 160),
      hours: (body.hours?.trim() ?? db.banner.hours).slice(0, 200),
      whatsappNumber: (body.whatsappNumber?.trim() ?? db.banner.whatsappNumber).slice(0, 40),
      whatsappUrl: (body.whatsappUrl?.trim() ?? db.banner.whatsappUrl).slice(0, 200),
    };
    await writeDb(db);
    return NextResponse.json(db.banner);
  } catch {
    return NextResponse.json(
      { error: "Error al guardar la franja de información" },
      { status: 400 }
    );
  }
}
