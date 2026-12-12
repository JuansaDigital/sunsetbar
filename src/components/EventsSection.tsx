"use client";

import { useEffect, useState } from "react";
import { CalendarDays, MapPin, Ticket, Image as ImageIcon, MessageCircle } from "lucide-react";
import type { EventItem, EventsSettings } from "@/lib/db";
import {
  eventWindow,
  formatEventDate,
  getEventStatus,
  splitCountdown,
} from "@/lib/events";

interface EventsSectionProps {
  events: EventItem[];
  settings: EventsSettings;
  /** Gallery item ids that still exist, so "Ver flyer" never points to a deleted slide */
  galleryIds: string[];
  whatsappUrl?: string;
}

function CountdownDigits({
  msLeft,
  large,
}: {
  msLeft: number | null;
  large: boolean;
}) {
  const parts =
    msLeft === null
      ? { days: "--", hours: "--", minutes: "--", seconds: "--" }
      : splitCountdown(msLeft);
  const cells: Array<[string, string]> = [
    [parts.days, "Días"],
    [parts.hours, "Hrs"],
    [parts.minutes, "Min"],
    [parts.seconds, "Seg"],
  ];

  return (
    <div className="flex items-start gap-3 sm:gap-5">
      {cells.map(([value, label], i) => (
        <div key={label} className="flex items-start gap-3 sm:gap-5">
          <div className="text-center">
            <div
              className={`font-mono font-bold tabular-nums leading-none text-amber-400 ${
                large ? "text-4xl sm:text-6xl lg:text-7xl" : "text-3xl sm:text-4xl"
              }`}
            >
              {value}
            </div>
            <div className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.25em] text-zinc-500">
              {label}
            </div>
          </div>
          {i < cells.length - 1 && (
            <span
              className={`font-mono font-bold leading-none text-zinc-600 ${
                large ? "text-4xl sm:text-6xl lg:text-7xl" : "text-3xl sm:text-4xl"
              }`}
              aria-hidden="true"
            >
              :
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

export function EventsSection({
  events,
  settings,
  galleryIds,
  whatsappUrl,
}: EventsSectionProps) {
  // null on the server / first paint so the HTML always matches and never flickers
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const shown = events.filter(
    (ev) => now === null || getEventStatus(ev, now) !== "finished"
  );

  if (!settings.enabled || shown.length === 0) return null;

  const goToFlyer = (galleryItemId: string) => {
    document
      .getElementById("galeria")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
    window.dispatchEvent(
      new CustomEvent("sunset:goto-gallery", { detail: { id: galleryItemId } })
    );
  };

  return (
    <section
      id="eventos"
      className="relative w-full scroll-mt-16 border-b border-white/10 bg-[#09090b] px-5 py-16 sm:px-10 sm:py-20 lg:px-16 2xl:px-24"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 mx-auto h-56 max-w-4xl bg-gradient-to-b from-orange-500/10 via-rose-500/5 to-transparent blur-3xl" />

      <div className="relative w-full">
        <div className="border-b border-white/10 pb-8">
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-orange-400">
            <CalendarDays className="h-4 w-4" />
            Agenda Sunset Bar
          </span>
          <h2 className="mt-2 font-display text-5xl leading-none tracking-wide text-white sm:text-6xl lg:text-7xl">
            {settings.title}
          </h2>
          {settings.subtitle?.trim() && (
            <p className="mt-3 max-w-xl text-sm text-zinc-400 sm:text-base">
              {settings.subtitle}
            </p>
          )}
        </div>

        <div className="divide-y divide-white/10">
          {shown.map((ev, index) => {
            const status = now === null ? "upcoming" : getEventStatus(ev, now);
            const { start, end } = eventWindow(ev);
            const isLive = status === "live";
            const msLeft =
              now === null ? null : isLive ? Math.max(0, end - now) : Math.max(0, start - now);
            const ctaHref = ev.ctaUrl || whatsappUrl || "";
            const hasFlyer = Boolean(
              ev.galleryItemId && galleryIds.includes(ev.galleryItemId)
            );

            return (
              <article
                key={ev.id}
                className="grid grid-cols-1 items-center gap-8 py-10 lg:grid-cols-12 lg:gap-10"
              >
                {/* Info */}
                <div className="lg:col-span-6">
                  {isLive ? (
                    <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-emerald-400">
                      <span className="relative flex h-2.5 w-2.5">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
                      </span>
                      En vivo ahora
                    </span>
                  ) : (
                    index === 0 && (
                      <span className="text-xs font-bold uppercase tracking-[0.25em] text-amber-400">
                        Próximo evento
                      </span>
                    )
                  )}

                  <h3
                    className={`mt-1 font-display leading-[0.95] tracking-wide text-white ${
                      index === 0 ? "text-4xl sm:text-6xl" : "text-3xl sm:text-5xl"
                    }`}
                  >
                    {ev.name}
                  </h3>

                  <div className="mt-4 flex flex-col gap-2 text-sm text-zinc-300 sm:text-base">
                    <span className="inline-flex items-center gap-2.5">
                      <CalendarDays className="h-4 w-4 shrink-0 text-orange-400" />
                      <span className="capitalize" suppressHydrationWarning>
                        {formatEventDate(ev.startsAt)}
                      </span>
                    </span>
                    {ev.location && (
                      <span className="inline-flex items-center gap-2.5">
                        <MapPin className="h-4 w-4 shrink-0 text-orange-400" />
                        {ev.location}
                      </span>
                    )}
                    {ev.price && (
                      <span className="inline-flex items-center gap-2.5">
                        <Ticket className="h-4 w-4 shrink-0 text-orange-400" />
                        {ev.price}
                      </span>
                    )}
                  </div>

                  {ev.description && (
                    <p className="mt-4 max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-base">
                      {ev.description}
                    </p>
                  )}

                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    {ctaHref && (
                      <a
                        href={ctaHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-zinc-950 shadow-lg shadow-orange-500/20 transition hover:brightness-110 sm:text-sm"
                      >
                        <MessageCircle className="h-4 w-4" />
                        {ev.ctaLabel || "Reservar"}
                      </a>
                    )}
                    {hasFlyer && ev.galleryItemId && (
                      <button
                        type="button"
                        onClick={() => goToFlyer(ev.galleryItemId as string)}
                        className="inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition hover:border-amber-400 hover:text-amber-300 sm:text-sm"
                      >
                        <ImageIcon className="h-4 w-4" />
                        Ver flyer
                      </button>
                    )}
                  </div>
                </div>

                {/* Countdown */}
                <div className="lg:col-span-6 lg:justify-self-end">
                  <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.25em] text-zinc-500">
                    {isLive ? "Termina en" : "Faltan"}
                  </p>
                  <CountdownDigits msLeft={msLeft} large={index === 0} />
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
