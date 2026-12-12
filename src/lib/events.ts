import type { EventItem } from "@/lib/db";

/**
 * Event times are stored as local Bogota time ("YYYY-MM-DDTHH:mm").
 * Colombia has no daylight saving, so the offset is always -05:00.
 * This keeps every countdown identical no matter where the visitor is.
 */
const BOGOTA_OFFSET = "-05:00";
const DEFAULT_LIVE_HOURS = 6;

export const LOCAL_DATETIME_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

export type EventStatus = "upcoming" | "live" | "finished";

export function parseBogota(local: string): number {
  return Date.parse(`${local}:00${BOGOTA_OFFSET}`);
}

export function eventWindow(ev: Pick<EventItem, "startsAt" | "endsAt">): {
  start: number;
  end: number;
} {
  const start = parseBogota(ev.startsAt);
  const end = ev.endsAt
    ? parseBogota(ev.endsAt)
    : start + DEFAULT_LIVE_HOURS * 60 * 60 * 1000;
  return { start, end };
}

export function getEventStatus(
  ev: Pick<EventItem, "startsAt" | "endsAt">,
  now: number
): EventStatus {
  const { start, end } = eventWindow(ev);
  if (now < start) return "upcoming";
  if (now < end) return "live";
  return "finished";
}

/** Events that should appear on the public site: active, valid and not finished, in admin-defined order. */
export function visibleEvents(events: EventItem[], now: number): EventItem[] {
  return events.filter((ev) => {
    if (!ev.active) return false;
    if (!Number.isFinite(parseBogota(ev.startsAt))) return false;
    return getEventStatus(ev, now) !== "finished";
  });
}

export function formatEventDate(startsAt: string): string {
  const ms = parseBogota(startsAt);
  if (!Number.isFinite(ms)) return "";
  return new Intl.DateTimeFormat("es-CO", {
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "America/Bogota",
  }).format(new Date(ms));
}

export function splitCountdown(msLeft: number): {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
} {
  const total = Math.max(0, Math.floor(msLeft / 1000));
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return {
    days: pad(days),
    hours: pad(hours),
    minutes: pad(minutes),
    seconds: pad(seconds),
  };
}
