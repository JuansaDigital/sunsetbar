import { isSafeHttpUrl } from "@/lib/auth";
import { LOCAL_DATETIME_RE, parseBogota } from "@/lib/events";
import type { EventItem } from "@/lib/db";

type ParseResult =
  | { ok: true; value: Omit<EventItem, "id"> }
  | { ok: false; error: string };

/** Validates and normalizes an event payload coming from the admin panel. */
export function parseEventInput(body: unknown, galleryIds: string[]): ParseResult {
  const b = (body ?? {}) as Record<string, unknown>;
  const str = (v: unknown, max: number) =>
    (typeof v === "string" ? v.trim() : "").slice(0, max);

  const name = str(b.name, 100);
  if (!name) return { ok: false, error: "El nombre del evento es obligatorio" };

  const startsAt = str(b.startsAt, 16);
  if (!LOCAL_DATETIME_RE.test(startsAt) || !Number.isFinite(parseBogota(startsAt))) {
    return { ok: false, error: "Fecha y hora de inicio inválidas" };
  }

  const endsAtRaw = str(b.endsAt, 16);
  let endsAt: string | undefined;
  if (endsAtRaw) {
    if (!LOCAL_DATETIME_RE.test(endsAtRaw) || !Number.isFinite(parseBogota(endsAtRaw))) {
      return { ok: false, error: "Fecha y hora de fin inválidas" };
    }
    if (parseBogota(endsAtRaw) <= parseBogota(startsAt)) {
      return { ok: false, error: "El fin del evento debe ser posterior al inicio" };
    }
    endsAt = endsAtRaw;
  }

  const ctaUrl = str(b.ctaUrl, 300);
  if (ctaUrl && !isSafeHttpUrl(ctaUrl)) {
    return { ok: false, error: "El enlace del botón debe comenzar con https:// o http://" };
  }

  const galleryItemIdRaw = str(b.galleryItemId, 80);
  const galleryItemId =
    galleryItemIdRaw && galleryIds.includes(galleryItemIdRaw) ? galleryItemIdRaw : undefined;

  return {
    ok: true,
    value: {
      name,
      startsAt,
      endsAt,
      location: str(b.location, 120),
      price: str(b.price, 60),
      description: str(b.description, 400),
      ctaLabel: str(b.ctaLabel, 40),
      ctaUrl,
      galleryItemId,
      active: typeof b.active === "boolean" ? b.active : true,
    },
  };
}
