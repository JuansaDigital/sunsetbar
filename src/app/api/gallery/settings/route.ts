import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { readDb, writeDb, type GallerySettings, type GalleryTransition } from "@/lib/db";

const VALID_TRANSITIONS = new Set<GalleryTransition>(["slide", "fade", "zoom"]);

export async function GET() {
  const db = await readDb();
  return NextResponse.json(db.gallerySettings);
}

export async function PUT(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<GallerySettings>;
    const seconds = Number(body.intervalSeconds);
    const intervalSeconds =
      !Number.isNaN(seconds) && seconds >= 2 && seconds <= 60 ? Math.round(seconds) : 5;
    const transition: GalleryTransition =
      body.transition && VALID_TRANSITIONS.has(body.transition)
        ? body.transition
        : "slide";
    const showOverlay =
      typeof body.showOverlay === "boolean" ? body.showOverlay : true;
    const showLeaderboardSlide =
      typeof body.showLeaderboardSlide === "boolean" ? body.showLeaderboardSlide : true;

    const db = await readDb();
    db.gallerySettings = {
      intervalSeconds,
      transition,
      showOverlay,
      showLeaderboardSlide,
    };
    await writeDb(db);
    return NextResponse.json(db.gallerySettings);
  } catch {
    return NextResponse.json(
      { error: "Error al guardar configuración de galería" },
      { status: 400 }
    );
  }
}
