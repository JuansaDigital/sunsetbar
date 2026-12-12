"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Volume2,
  VolumeX,
  Calendar,
  Sparkles,
  Maximize2,
  Minimize2,
  Trophy,
  Flame,
  Beer,
  Crown,
  QrCode,
  Gift,
} from "lucide-react";
import Link from "next/link";
import QRCode from "qrcode";
import type {
  ChallengeConfig,
  Contestant,
  GalleryItem,
  GallerySettings,
  PaidContestant,
} from "@/lib/db";
import { DigitalTime } from "@/components/DigitalTime";

interface HorizontalGalleryProps {
  items: GalleryItem[];
  settings: GallerySettings;
  contestants: Contestant[];
  challenge: ChallengeConfig;
  paidContestants: PaidContestant[];
  paidChallenge: ChallengeConfig;
  /** Gallery items whose text lives in the Events section, so the slide shows only the flyer */
  linkedIds?: string[];
}

type SlideEntry =
  | { kind: "media"; id: string; item: GalleryItem }
  | { kind: "paid_leaderboard"; id: string }
  | { kind: "leaderboard"; id: string }
  | { kind: "affiliates_qr"; id: string };

export function HorizontalGallery({
  items,
  settings,
  contestants,
  challenge,
  paidContestants,
  paidChallenge,
  linkedIds = [],
}: HorizontalGalleryProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const [muted, setMuted] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [trackIndex, setTrackIndex] = useState(0);
  const [enableTransition, setEnableTransition] = useState(true);
  const [affiliatesQrUrl, setAffiliatesQrUrl] = useState<string>("");

  useEffect(() => {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "https://sunsetbar.cloud";
    QRCode.toDataURL(`${origin}/afiliados?modo=registro`, {
      width: 360,
      margin: 2,
      color: { dark: "#09090b", light: "#ffffff" },
    })
      .then(setAffiliatesQrUrl)
      .catch(() => {});
  }, []);

  const sortedPaid = useMemo(
    () => [...paidContestants].sort((a, b) => b.beersCount - a.beersCount).slice(0, 6),
    [paidContestants]
  );

  const sortedContestants = useMemo(
    () =>
      [...contestants]
        .filter((c) => c.timeSeconds > 0)
        .sort((a, b) => a.timeSeconds - b.timeSeconds)
        .slice(0, 6),
    [contestants]
  );

  const slides: SlideEntry[] = useMemo(() => {
    const base: SlideEntry[] = items.map((item) => ({
      kind: "media",
      id: item.id,
      item,
    }));
    if (settings.showLeaderboardSlide) {
      base.push({ kind: "paid_leaderboard", id: "paid-beer-challenge-leaderboard" });
      base.push({ kind: "leaderboard", id: "beer-challenge-leaderboard" });
    }
    base.push({ kind: "affiliates_qr", id: "affiliates-register-qr" });
    return base;
  }, [items, settings.showLeaderboardSlide]);

  const count = slides.length;
  const activeDot = count > 0 ? trackIndex % count : 0;
  const intervalMs = Math.max(2, settings.intervalSeconds) * 1000;

  const goNext = useCallback(() => {
    if (count <= 1) return;
    if (settings.transition === "slide") {
      setEnableTransition(true);
      setTrackIndex((prev) => prev + 1);
    } else {
      setTrackIndex((prev) => (prev + 1) % count);
    }
  }, [count, settings.transition]);

  const goPrev = useCallback(() => {
    if (count <= 1) return;
    if (settings.transition === "slide") {
      if (trackIndex === 0) {
        setEnableTransition(false);
        setTrackIndex(count);
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            setEnableTransition(true);
            setTrackIndex(count - 1);
          });
        });
      } else {
        setEnableTransition(true);
        setTrackIndex((prev) => prev - 1);
      }
    } else {
      setTrackIndex((prev) => (prev - 1 + count) % count);
    }
  }, [count, settings.transition, trackIndex]);

  const goToIndex = (idx: number) => {
    setEnableTransition(true);
    setTrackIndex(idx);
  };

  // "Ver flyer" in the Events section jumps straight to that event's gallery slide
  useEffect(() => {
    const onGoto = (e: Event) => {
      const id = (e as CustomEvent<{ id: string }>).detail?.id;
      const idx = slides.findIndex((s) => s.kind === "media" && s.item.id === id);
      if (idx >= 0) {
        setEnableTransition(true);
        setTrackIndex(idx);
      }
    };
    window.addEventListener("sunset:goto-gallery", onGoto);
    return () => window.removeEventListener("sunset:goto-gallery", onGoto);
  }, [slides]);

  const activeEntry = slides[activeDot];
  const isActiveVideo =
    activeEntry?.kind === "media" && activeEntry.item.type === "video";

  // Auto-advance: images & leaderboards use intervalSeconds; videos advance via onEnded
  useEffect(() => {
    if (count <= 1 || isActiveVideo) return;
    const timer = setTimeout(goNext, intervalMs);
    return () => clearTimeout(timer);
  }, [count, goNext, intervalMs, isActiveVideo, trackIndex]);

  // Restart & play active video from 0 whenever it becomes the current slide
  useEffect(() => {
    const container = sectionRef.current;
    if (!container) return;
    const videos = container.querySelectorAll<HTMLVideoElement>("video[data-slide-idx]");
    videos.forEach((vid) => {
      const idx = Number(vid.dataset.slideIdx);
      if (idx === activeDot) {
        vid.currentTime = 0;
        vid.play().catch(() => {});
      } else {
        vid.pause();
      }
    });
  }, [activeDot, trackIndex]);

  const handleTransitionEnd = () => {
    if (settings.transition === "slide" && count > 1 && trackIndex >= count) {
      setEnableTransition(false);
      setTrackIndex(0);
    }
  };

  useEffect(() => {
    const onFullscreenChange = () => {
      if (!document.fullscreenElement) {
        setIsFullscreen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsFullscreen(false);
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("fullscreenchange", onFullscreenChange);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  useEffect(() => {
    if (isFullscreen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isFullscreen]);

  const toggleFullscreen = async () => {
    if (!isFullscreen) {
      setIsFullscreen(true);
      try {
        const el = sectionRef.current as (HTMLElement & {
          webkitRequestFullscreen?: () => Promise<void> | void;
        }) | null;
        if (el?.requestFullscreen) {
          await el.requestFullscreen();
        } else if (el?.webkitRequestFullscreen) {
          await el.webkitRequestFullscreen();
        }
      } catch {
        // Fallback CSS fullscreen already active for iOS / mobile browsers
      }
    } else {
      setIsFullscreen(false);
      try {
        if (document.fullscreenElement && document.exitFullscreen) {
          await document.exitFullscreen();
        }
      } catch {
        // Ignore
      }
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) {
        goNext();
      } else {
        goPrev();
      }
    }
  };

  if (count === 0) {
    return (
      <section
        id="galeria"
        className="flex h-[100dvh] w-full items-center justify-center bg-zinc-950 px-6 text-center text-zinc-400"
      >
        <p>Aún no hay eventos en la galería. Agrégalos desde el panel Admin.</p>
      </section>
    );
  }

  const renderPaidLeaderboardSlide = () => {
    const leader = sortedPaid[0];
    return (
      <div className="relative flex h-full w-full flex-col justify-center bg-[#09090b] px-5 sm:px-10 lg:px-16 2xl:px-24 pt-20 pb-20">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(245,158,11,0.24),_transparent_60%)]" />
        <div className="relative w-full">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/15 pb-6">
            <div className="flex items-center gap-4">
              {leader?.photoUrl ? (
                <img
                  src={leader.photoUrl}
                  alt={leader.name}
                  className="h-16 w-16 sm:h-20 sm:w-20 rounded-full object-cover ring-2 ring-amber-400 shadow-lg shadow-amber-500/30"
                />
              ) : (
                <img
                  src="/images/logo.png"
                  alt="Sunset Bar"
                  className="h-14 w-14 sm:h-16 sm:w-16 rounded-full ring-2 ring-amber-500/60"
                />
              )}
              <div>
                {paidChallenge.badge?.trim() && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.25em] text-amber-400">
                    <Crown className="h-3.5 w-3.5" />
                    {paidChallenge.badge}
                  </span>
                )}
                <h2 className="font-display text-4xl sm:text-6xl lg:text-7xl tracking-wide text-white leading-none mt-1">
                  {paidChallenge.title}
                </h2>
              </div>
            </div>

            {leader && (
              <div className="text-left sm:text-right">
                <span className="block text-[11px] uppercase tracking-[0.2em] text-zinc-400">
                  Líder actual (1 min)
                </span>
                <span className="font-display text-4xl sm:text-6xl text-amber-400 leading-none">
                  {leader.beersCount} 🍺
                </span>
              </div>
            )}
          </div>

          <div className="mt-4 divide-y divide-white/10">
            {sortedPaid.map((person, index) => {
              const isFirst = index === 0;
              return (
                <div
                  key={person.id}
                  className={`grid grid-cols-12 items-center gap-3 py-3.5 sm:py-4 ${
                    isFirst ? "text-amber-300" : "text-white"
                  }`}
                >
                  <div className="col-span-2 sm:col-span-1 flex items-center gap-1.5 font-display text-3xl sm:text-4xl">
                    {isFirst ? (
                      <Trophy className="h-6 w-6 sm:h-7 sm:w-7 text-amber-400" />
                    ) : (
                      <span className="text-zinc-400">#{index + 1}</span>
                    )}
                  </div>
                  <div className="col-span-6 sm:col-span-5 flex items-center gap-3 min-w-0">
                    {index < 3 && person.photoUrl && (
                      <img
                        src={person.photoUrl}
                        alt={person.name}
                        className={`h-10 w-10 sm:h-12 sm:w-12 shrink-0 rounded-full object-cover ring-2 ${
                          index === 0
                            ? "ring-amber-400"
                            : index === 1
                            ? "ring-zinc-300"
                            : "ring-orange-500"
                        }`}
                      />
                    )}
                    <div className="min-w-0">
                      <div className="truncate text-lg sm:text-2xl font-bold">
                        {person.name}
                      </div>
                      {person.nickname && (
                        <div className="truncate text-xs sm:text-sm text-orange-300/80">
                          &ldquo;{person.nickname}&rdquo;
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="hidden sm:flex sm:col-span-4 items-center gap-2 text-sm lg:text-base text-zinc-300">
                    <Beer className="h-4 w-4 text-orange-400 shrink-0" />
                    <span className="truncate">{person.drink}</span>
                  </div>
                  <div className="col-span-4 sm:col-span-2 text-right font-mono text-2xl sm:text-3xl font-bold text-amber-400">
                    {person.beersCount} 🍺
                  </div>
                </div>
              );
            })}

            {sortedPaid.length === 0 && (
              <div className="py-16 text-center space-y-2">
                <Crown className="mx-auto h-12 w-12 text-amber-400/70" />
                <p className="font-display text-3xl sm:text-4xl tracking-wide text-white">
                  {paidChallenge.emptyMessage ||
                    "¡INSCRÍBETE EN BARRA Y MARCA EL RÉCORD DE 1 MINUTO!"}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderLeaderboardSlide = () => {
    const categories =
      challenge.beerCategories && challenge.beerCategories.length > 0
        ? challenge.beerCategories
        : ["Águila", "Club Colombia", "Corona"];

    const norm = (s: string) =>
      s
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");

    const leader = sortedContestants[0];
    return (
      <div className="relative flex h-full w-full flex-col justify-center bg-[#09090b] px-5 sm:px-10 lg:px-16 2xl:px-24 pt-20 pb-20 overflow-y-auto">
        {/* Sunset ambient glow */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(249,115,22,0.22),_transparent_60%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_rgba(225,29,72,0.14),_transparent_55%)]" />

        <div className="relative w-full">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/15 pb-5">
            <div className="flex items-center gap-4">
              {leader?.photoUrl ? (
                <img
                  src={leader.photoUrl}
                  alt={leader.name}
                  className="h-14 w-14 sm:h-16 sm:w-16 rounded-full object-cover ring-2 ring-amber-400 shadow-lg shadow-amber-500/30"
                />
              ) : (
                <img
                  src="/images/logo.png"
                  alt="Sunset Bar"
                  className="h-14 w-14 sm:h-16 sm:w-16 rounded-full ring-2 ring-orange-500/60"
                />
              )}
              <div>
                {challenge.badge?.trim() && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.25em] text-orange-400">
                    <Flame className="h-3.5 w-3.5" />
                    {challenge.badge}
                  </span>
                )}
                <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl tracking-wide text-white leading-none mt-1">
                  {challenge.title}
                </h2>
              </div>
            </div>

            {leader && (
              <div className="text-left sm:text-right">
                <span className="block text-[11px] uppercase tracking-[0.2em] text-zinc-400">
                  Mejor tiempo general
                </span>
                <span className="text-3xl sm:text-5xl text-amber-400 leading-none">
                  <DigitalTime seconds={leader.timeSeconds} />
                </span>
              </div>
            )}
          </div>

          {/* 3 Beer Category Records in 1 Slide */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6">
            {categories.map((cat) => {
              const catContestants = contestants
                .filter((c) => c.timeSeconds > 0 && norm(c.drink).includes(norm(cat)))
                .sort((a, b) => a.timeSeconds - b.timeSeconds);
              const catLeader = catContestants[0];
              const runnersUp = catContestants.slice(1, 4);

              return (
                <div
                  key={cat}
                  className="flex flex-col justify-between rounded-3xl border border-white/10 bg-zinc-900/75 p-5 sm:p-6 backdrop-blur"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
                      <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-black uppercase tracking-[0.2em] text-orange-400">
                        <Beer className="h-4 w-4 shrink-0" />
                        {cat}
                      </span>
                      <span className="text-[11px] font-semibold text-zinc-400">
                        {catContestants.length} retador(es)
                      </span>
                    </div>

                    {catLeader ? (
                      <div className="mt-4">
                        <div className="flex items-center gap-3">
                          {catLeader.photoUrl ? (
                            <img
                              src={catLeader.photoUrl}
                              alt={catLeader.name}
                              className="h-12 w-12 shrink-0 rounded-full object-cover ring-2 ring-amber-400"
                            />
                          ) : (
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-amber-400/15 ring-1 ring-amber-400/40">
                              <Trophy className="h-6 w-6 text-amber-400" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <span className="block text-[10px] font-bold uppercase tracking-widest text-amber-400">
                              🏆 Récord Actual
                            </span>
                            <div className="truncate text-lg sm:text-xl font-black text-white">
                              {catLeader.name}
                            </div>
                            {catLeader.nickname && (
                              <div className="truncate text-xs text-orange-300/80">
                                &ldquo;{catLeader.nickname}&rdquo;
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="mt-4 text-4xl sm:text-5xl font-black text-amber-400 leading-none">
                          <DigitalTime seconds={catLeader.timeSeconds} />
                        </div>

                        {runnersUp.length > 0 && (
                          <div className="mt-4 space-y-2 border-t border-white/10 pt-3">
                            {runnersUp.map((p, i) => (
                              <div
                                key={p.id}
                                className="flex items-center justify-between gap-2 text-xs sm:text-sm"
                              >
                                <span className="truncate text-zinc-300">
                                  <span className="font-bold text-zinc-500 mr-1.5">
                                    #{i + 2}
                                  </span>
                                  {p.name}
                                </span>
                                <span className="shrink-0 font-bold text-amber-300/90">
                                  <DigitalTime seconds={p.timeSeconds} />
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="py-8 text-center">
                        <Trophy className="mx-auto h-8 w-8 text-zinc-600" />
                        <p className="mt-2 text-sm font-bold text-zinc-300">
                          Sin récord aún
                        </p>
                        <p className="text-xs text-zinc-500 mt-1">
                          ¡Sé el primero en {cat}!
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  const renderSlide = (entry: SlideEntry, slideIdx: number) => {
    if (entry.kind === "paid_leaderboard") {
      return renderPaidLeaderboardSlide();
    }
    if (entry.kind === "leaderboard") {
      return renderLeaderboardSlide();
    }
    if (entry.kind === "affiliates_qr") {
      return (
        <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-zinc-950 via-orange-950/50 to-zinc-950 px-6 py-10">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(251,146,60,0.22),transparent_50%),radial-gradient(circle_at_80%_80%,rgba(244,63,94,0.18),transparent_50%)]" />
          <div className="relative z-10 mx-auto flex max-w-4xl flex-col md:flex-row items-center justify-center gap-8 md:gap-12 text-center md:text-left">
            {/* Text side */}
            <div className="max-w-lg">
              <div className="inline-flex items-center gap-2 rounded-full border border-orange-500/40 bg-orange-500/15 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.25em] text-orange-300 mb-4">
                <Gift className="h-4 w-4" />
                Club Sunset Bar
              </div>
              <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-black tracking-wide uppercase bg-gradient-to-r from-amber-200 via-orange-400 to-rose-500 bg-clip-text text-transparent leading-none">
                REGÍSTRATE EN AFILIADOS
              </h2>
              <p className="mt-4 text-sm sm:text-base lg:text-lg text-zinc-300">
                Escanea el código QR con tu celular, regístrate gratis con tu nombre y WhatsApp,
                acumula visitas y gana premios en Sunset Bar.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center md:justify-start gap-3">
                <Link
                  href="/afiliados?modo=registro"
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 px-6 py-3 text-xs sm:text-sm font-black uppercase tracking-wider text-zinc-950 shadow-lg shadow-orange-500/25 transition hover:brightness-110"
                >
                  <QrCode className="h-4 w-4" />
                  Registrarme ahora
                </Link>
              </div>
            </div>

            {/* QR side */}
            <div className="flex flex-col items-center rounded-3xl border border-orange-500/30 bg-zinc-900/80 p-5 shadow-2xl backdrop-blur">
              {affiliatesQrUrl ? (
                <img
                  src={affiliatesQrUrl}
                  alt="QR Regístrate en Afiliados Sunset Bar"
                  className="h-48 w-48 sm:h-56 sm:w-56 lg:h-64 lg:w-64 rounded-2xl bg-white p-2.5 shadow-lg"
                />
              ) : (
                <div className="h-48 w-48 sm:h-56 sm:w-56 rounded-2xl bg-zinc-800 animate-pulse" />
              )}
              <span className="mt-3 text-xs font-bold uppercase tracking-[0.2em] text-amber-300">
                Escanea aquí · sunsetbar.cloud/afiliados
              </span>
            </div>
          </div>
        </div>
      );
    }
    const item = entry.item;
    const handleVideoEnded = () => {
      if (count > 1 && slideIdx === activeDot) {
        goNext();
      }
    };
    return (
      <>
        {item.type === "video" ? (
          item.mobileUrl ? (
            <>
              <video
                data-slide-idx={slideIdx}
                src={item.mobileUrl}
                autoPlay
                loop={count === 1}
                muted={muted}
                playsInline
                onEnded={handleVideoEnded}
                className="block md:hidden h-full w-full object-cover"
              />
              <video
                data-slide-idx={slideIdx}
                src={item.url}
                autoPlay
                loop={count === 1}
                muted={muted}
                playsInline
                onEnded={handleVideoEnded}
                className="hidden md:block h-full w-full object-cover"
              />
            </>
          ) : (
            <video
              data-slide-idx={slideIdx}
              src={item.url}
              autoPlay
              loop={count === 1}
              muted={muted}
              playsInline
              onEnded={handleVideoEnded}
              className="h-full w-full object-cover"
            />
          )
        ) : item.mobileUrl ? (
          <picture className="block h-full w-full">
            <source media="(max-width: 767px)" srcSet={item.mobileUrl} />
            <img
              src={item.url}
              alt={item.title}
              className="h-full w-full object-cover"
            />
          </picture>
        ) : (
          <img
            src={item.url}
            alt={item.title}
            className="h-full w-full object-cover"
          />
        )}

        {!isFullscreen && !linkedIds.includes(item.id) && (
          <>
            <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-zinc-950/25 to-zinc-950/20" />
            <div className="absolute inset-0 bg-gradient-to-r from-zinc-950/70 via-zinc-950/15 to-transparent" />
          </>
        )}
        {!isFullscreen && linkedIds.includes(item.id) && (
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-zinc-950/55 via-transparent to-transparent" />
        )}

        {settings.showOverlay && !isFullscreen && !linkedIds.includes(item.id) && (
          <div className="absolute inset-0 flex items-end pb-20 sm:pb-24 lg:pb-28">
            <div className="w-full px-5 sm:px-10 lg:px-16 2xl:px-24">
              <div className="max-w-3xl space-y-3 sm:space-y-4">
                {(item.tag?.trim() || item.date?.trim()) && (
                  <div className="flex flex-wrap items-center gap-3">
                    {item.tag?.trim() && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-500 to-rose-600 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-zinc-950">
                        <Sparkles className="h-3 w-3" />
                        {item.tag}
                      </span>
                    )}
                    {item.date?.trim() && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium tracking-wider text-zinc-200">
                        <Calendar className="h-3.5 w-3.5 text-orange-400" />
                        {item.date}
                      </span>
                    )}
                  </div>
                )}

                <h1 className="font-display text-5xl sm:text-7xl lg:text-8xl 2xl:text-9xl tracking-wide text-white drop-shadow-lg leading-[0.92]">
                  {item.title}
                </h1>

                {item.subtitle?.trim() && (
                  <p className="max-w-xl text-sm sm:text-base lg:text-lg text-zinc-200/90 leading-relaxed">
                    {item.subtitle}
                  </p>
                )}

                {item.type === "video" && (
                  <div className="flex flex-wrap items-center gap-4 pt-2">
                    <button
                      type="button"
                      onClick={() => setMuted((m) => !m)}
                      className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-zinc-950/50 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white backdrop-blur-md transition hover:bg-white/10"
                    >
                      {muted ? (
                        <>
                          <VolumeX className="h-4 w-4 text-orange-400" /> Activar sonido
                        </>
                      ) : (
                        <>
                          <Volume2 className="h-4 w-4 text-orange-400" /> Silenciar
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </>
    );
  };

  const slidesForTrack = count > 1 ? [...slides, slides[0]] : slides;

  return (
    <section
      ref={sectionRef}
      id="galeria"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className={
        isFullscreen
          ? "fixed inset-0 z-[9999] h-[100dvh] w-screen overflow-hidden bg-zinc-950 touch-pan-y"
          : "relative h-[100dvh] w-full overflow-hidden bg-zinc-950 touch-pan-y"
      }
    >
      {settings.transition === "slide" ? (
        <div
          onTransitionEnd={handleTransitionEnd}
          className={`flex h-full w-full ${
            enableTransition ? "transition-transform duration-700 ease-in-out" : ""
          }`}
          style={{ transform: `translate3d(-${trackIndex * 100}%, 0, 0)` }}
        >
          {slidesForTrack.map((entry, idx) => (
            <div
              key={`${entry.id}-${idx}`}
              className="relative h-[100dvh] w-full shrink-0 overflow-hidden"
            >
              {renderSlide(entry, idx % count)}
            </div>
          ))}
        </div>
      ) : (
        <div className="relative h-full w-full">
          {slides.map((entry, idx) => {
            const isActive = idx === activeDot;
            const zoomClass =
              settings.transition === "zoom"
                ? isActive
                  ? "scale-100"
                  : "scale-110"
                : "";
            return (
              <div
                key={entry.id}
                className={`absolute inset-0 h-full w-full overflow-hidden transition-all duration-1000 ease-in-out ${
                  isActive ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
                } ${zoomClass}`}
              >
                {renderSlide(entry, idx)}
              </div>
            );
          })}
        </div>
      )}

      <div className="absolute bottom-6 sm:bottom-8 left-0 right-0 z-20 flex w-full items-center justify-between px-5 sm:px-10 lg:px-16 2xl:px-24">
        <div className="flex items-center gap-2">
          {slides.map((entry, idx) => (
            <button
              key={entry.id}
              type="button"
              onClick={() => goToIndex(idx)}
              aria-label={`Ir a diapositiva ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all ${
                idx === activeDot
                  ? "w-10 bg-gradient-to-r from-amber-400 to-orange-500"
                  : "w-3 bg-white/30 hover:bg-white/60"
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={toggleFullscreen}
          aria-label={
            isFullscreen ? "Salir de pantalla completa" : "Ver galería en pantalla completa"
          }
          title={isFullscreen ? "Salir de pantalla completa" : "Pantalla completa"}
          className="inline-flex items-center gap-1.5 rounded-full border border-orange-500/40 bg-zinc-950/70 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-orange-300 backdrop-blur-md transition hover:bg-orange-500 hover:text-zinc-950"
        >
          {isFullscreen ? (
            <>
              <Minimize2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Salir</span>
            </>
          ) : (
            <>
              <Maximize2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Full Screen</span>
            </>
          )}
        </button>
      </div>
    </section>
  );
}
