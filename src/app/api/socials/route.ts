import { NextResponse } from "next/server";
import crypto from "crypto";
import { getAdminSession, isSafeHttpUrl } from "@/lib/auth";
import { readDb, writeDb, type SocialConfig, type SocialLink, type SocialPlatform } from "@/lib/db";

const VALID_PLATFORMS = new Set<SocialPlatform>([
  "instagram",
  "facebook",
  "google_maps",
  "whatsapp",
  "tiktok",
  "youtube",
  "web",
]);

export async function GET() {
  const db = await readDb();
  return NextResponse.json(db.socials);
}

export async function PUT(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<SocialConfig>;
    const rawLinks = Array.isArray(body.links) ? body.links : [];
    const cleanLinks: SocialLink[] = [];

    for (const item of rawLinks.slice(0, 20)) {
      const url = (item.url ?? "").trim();
      const label = (item.label ?? "").trim();
      const platform = VALID_PLATFORMS.has(item.platform) ? item.platform : "web";
      if (!url || !isSafeHttpUrl(url)) {
        return NextResponse.json(
          { error: "Todas las URLs deben comenzar con https:// o http://" },
          { status: 400 }
        );
      }
      cleanLinks.push({
        id: item.id || crypto.randomUUID(),
        platform,
        label: label.slice(0, 100) || platform,
        url: url.slice(0, 500),
      });
    }

    const db = await readDb();
    db.socials = {
      locationText: (body.locationText?.trim() ?? db.socials.locationText).slice(0, 120),
      description: (body.description?.trim() ?? db.socials.description).slice(0, 400),
      links: cleanLinks,
    };
    await writeDb(db);
    return NextResponse.json(db.socials);
  } catch {
    return NextResponse.json({ error: "Error al guardar redes" }, { status: 400 });
  }
}
