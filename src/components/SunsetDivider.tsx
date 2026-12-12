import type { ReactNode } from "react";
import { MapPin, Clock, MessageCircle, ArrowUpRight } from "lucide-react";
import type { BannerConfig } from "@/lib/db";

interface SunsetDividerProps {
  banner: BannerConfig;
  mapsUrl?: string;
  /** Rendered between the marquee and the quick-info strip (e.g. the Events section) */
  children?: ReactNode;
}

export function SunsetDivider({
  banner,
  mapsUrl = "https://maps.google.com/?q=Calle+44+Urbanizacion+Tayrona+Tamaca+Santa+Marta",
  children,
}: SunsetDividerProps) {
  const repeatedText = banner.marqueeText.trim() || "SUNSET BAR SANTA MARTA ·";

  return (
    <div id="ubicacion" className="w-full bg-[#09090b] scroll-mt-16">
      {/* 1. Infinite Marquee Ticker */}
      <div className="w-full overflow-hidden border-y border-white/10 bg-gradient-to-r from-orange-500/10 via-amber-500/5 to-rose-500/10 py-4">
        <div className="animate-sunset-marquee">
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className="mx-6 whitespace-nowrap font-display text-2xl sm:text-3xl tracking-[0.18em] text-zinc-200"
            >
              {repeatedText}
            </span>
          ))}
        </div>
      </div>

      {/* 2. Events section (countdown, name, details) */}
      {children}

      {/* 3. Open Quick Info Strip (Address · Hours · WhatsApp) */}
      <div className="w-full border-b border-white/10 px-5 sm:px-10 lg:px-16 2xl:px-24">
        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-white/10">
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group py-6 md:py-7 md:pr-8 flex items-center justify-between gap-3.5 transition hover:opacity-90"
          >
            <div className="flex items-start gap-3.5">
              <MapPin className="h-5 w-5 text-orange-400 shrink-0 mt-0.5" />
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-[0.25em] text-zinc-500">
                  Ubicación · Ver mapa
                </span>
                <p className="mt-1 text-sm sm:text-base font-medium text-zinc-200 group-hover:text-orange-300 transition">
                  {banner.address}
                </p>
              </div>
            </div>
            <ArrowUpRight className="h-5 w-5 text-zinc-500 shrink-0 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-orange-400" />
          </a>

          <div className="py-6 md:py-7 md:px-8 flex items-start gap-3.5">
            <Clock className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-[0.25em] text-zinc-500">
                Horario
              </span>
              <p className="mt-1 whitespace-pre-line text-sm sm:text-base font-medium text-zinc-200 leading-snug">
                {banner.hours}
              </p>
            </div>
          </div>

          <a
            href={banner.whatsappUrl || "https://wa.me/"}
            target="_blank"
            rel="noopener noreferrer"
            className="group py-6 md:py-7 md:pl-8 flex items-center justify-between gap-3.5 transition hover:opacity-90"
          >
            <div className="flex items-start gap-3.5">
              <MessageCircle className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-[0.25em] text-zinc-500">
                  Reservas · WhatsApp
                </span>
                <p className="mt-1 text-sm sm:text-base font-bold text-white group-hover:text-emerald-300 transition">
                  {banner.whatsappNumber}
                </p>
              </div>
            </div>
            <ArrowUpRight className="h-5 w-5 text-zinc-500 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-emerald-400" />
          </a>
        </div>
      </div>
    </div>
  );
}
