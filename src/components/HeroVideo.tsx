"use client";

import { useState } from "react";
import { Volume2, VolumeX, ChevronDown, MapPin } from "lucide-react";

export function HeroVideo() {
  const [muted, setMuted] = useState(true);

  return (
    <section
      id="inicio"
      className="relative h-[100dvh] w-full overflow-hidden bg-zinc-950"
    >
      {/* Full-screen looping hero video */}
      <video
        autoPlay
        loop
        muted={muted}
        playsInline
        poster="/images/og-sunset-bar.jpg"
        className="h-full w-full object-cover"
      >
        <source src="/videos/hero.mp4" type="video/mp4" />
        <source src="/videos/hero.mov" type="video/quicktime" />
      </video>

      {/* Atmospheric sunset gradients */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/35 to-zinc-950/40" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-zinc-950/70 via-transparent to-transparent" />

      {/* Center / Bottom-left editorial hero content */}
      <div className="absolute inset-0 flex items-end pb-20 sm:pb-24 lg:pb-28">
        <div className="w-full px-5 sm:px-10 lg:px-16 2xl:px-24">
          <div className="max-w-3xl space-y-4">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.28em] text-amber-400">
              <MapPin className="h-3.5 w-3.5" />
              Santa Marta · Calle 44, Urb. Tayrona
            </span>

            <h1 className="font-display text-6xl sm:text-8xl lg:text-9xl tracking-wide text-white leading-[0.9] drop-shadow-xl">
              SUNSET <span className="text-orange-400">BAR</span>
            </h1>

            <p className="max-w-xl text-sm sm:text-base lg:text-lg text-zinc-200/90 leading-relaxed">
              Buena música, tardes con amigos y noches inolvidables frente al atardecer.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#galeria"
                className="rounded-full bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 px-6 py-3 text-xs sm:text-sm font-bold uppercase tracking-wider text-zinc-950 shadow-lg shadow-orange-500/25 transition hover:brightness-110"
              >
                Ver Eventos
              </a>
              <a
                href="/concursos"
                className="rounded-full border border-white/25 bg-zinc-950/45 px-6 py-3 text-xs sm:text-sm font-semibold uppercase tracking-wider text-white backdrop-blur-md transition hover:border-amber-400 hover:text-amber-300"
              >
                Concursos
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom controls: Scroll cue + Mute/Unmute */}
      <div className="absolute bottom-6 sm:bottom-8 left-0 right-0 z-20 flex w-full items-center justify-between px-5 sm:px-10 lg:px-16 2xl:px-24">
        <a
          href="#galeria"
          aria-label="Bajar a la galería de eventos"
          className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.25em] text-zinc-300 transition hover:text-orange-400"
        >
          <ChevronDown className="h-4 w-4 animate-bounce text-orange-400" />
          Explorar
        </a>

        <button
          type="button"
          onClick={() => setMuted((m) => !m)}
          aria-label={muted ? "Activar sonido" : "Silenciar video"}
          className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-zinc-950/60 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-200 backdrop-blur-md transition hover:border-orange-400 hover:text-orange-300"
        >
          {muted ? (
            <>
              <VolumeX className="h-3.5 w-3.5 text-orange-400" />
              <span className="hidden sm:inline">Sonido</span>
            </>
          ) : (
            <>
              <Volume2 className="h-3.5 w-3.5 text-orange-400" />
              <span className="hidden sm:inline">Silenciar</span>
            </>
          )}
        </button>
      </div>
    </section>
  );
}
