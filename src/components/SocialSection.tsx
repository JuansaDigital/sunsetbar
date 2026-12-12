import {
  Instagram,
  Facebook,
  MapPin,
  MessageCircle,
  Music2,
  ArrowUpRight,
  Navigation,
  Youtube,
  Globe,
} from "lucide-react";
import type { SocialConfig, SocialPlatform } from "@/lib/db";

interface SocialSectionProps {
  socials: SocialConfig;
}

const PLATFORM_META: Record<
  SocialPlatform,
  {
    name: string;
    icon: typeof Instagram;
    color: string;
    hoverColor: string;
  }
> = {
  instagram: {
    name: "Instagram",
    icon: Instagram,
    color: "text-orange-400",
    hoverColor: "group-hover:text-orange-400",
  },
  facebook: {
    name: "Facebook",
    icon: Facebook,
    color: "text-blue-400",
    hoverColor: "group-hover:text-blue-400",
  },
  google_maps: {
    name: "Google Maps",
    icon: Navigation,
    color: "text-red-400",
    hoverColor: "group-hover:text-red-400",
  },
  whatsapp: {
    name: "WhatsApp",
    icon: MessageCircle,
    color: "text-emerald-400",
    hoverColor: "group-hover:text-emerald-400",
  },
  tiktok: {
    name: "TikTok",
    icon: Music2,
    color: "text-pink-400",
    hoverColor: "group-hover:text-pink-400",
  },
  youtube: {
    name: "YouTube",
    icon: Youtube,
    color: "text-rose-500",
    hoverColor: "group-hover:text-rose-400",
  },
  web: {
    name: "Enlace",
    icon: Globe,
    color: "text-amber-400",
    hoverColor: "group-hover:text-amber-400",
  },
};

export function SocialSection({ socials }: SocialSectionProps) {
  return (
    <section
      id="redes"
      className="relative w-full border-t border-white/10 bg-zinc-950 py-20 sm:py-28 px-5 sm:px-10 lg:px-16 2xl:px-24"
    >
      <div className="grid items-center gap-12 lg:grid-cols-12">
        {/* Left: Brand & Open Social List */}
        <div className="lg:col-span-7 space-y-8">
          <div className="flex items-center gap-4">
            <img
              src="/images/logo.png"
              alt="Sunset Bar Santa Marta"
              className="h-14 w-14 sm:h-16 sm:w-16 rounded-full ring-2 ring-orange-500/50"
            />
            <div>
              <h2 className="font-display text-4xl sm:text-6xl tracking-wide text-white leading-none">
                SÍGUENOS EN <span className="text-orange-400">REDES</span>
              </h2>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-zinc-400">
                <MapPin className="h-4 w-4 text-orange-400" />
                {socials.locationText}
              </p>
            </div>
          </div>

          <p className="max-w-xl text-sm sm:text-base text-zinc-300 leading-relaxed">
            {socials.description}
          </p>

          {/* Open hairline links — no boxes */}
          {socials.links.length > 0 && (
            <div className="divide-y divide-white/10 border-y border-white/10">
              {socials.links.map((item) => {
                const meta = PLATFORM_META[item.platform] ?? PLATFORM_META.web;
                const Icon = meta.icon;
                return (
                  <a
                    key={item.id}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between py-5 transition hover:pl-2"
                  >
                    <div className="flex items-center gap-4">
                      <Icon className={`h-6 w-6 ${meta.color}`} />
                      <div>
                        <div className="text-base sm:text-lg font-bold text-white">
                          {meta.name}
                        </div>
                        <div className="text-xs sm:text-sm text-zinc-400">
                          {item.label}
                        </div>
                      </div>
                    </div>
                    <ArrowUpRight
                      className={`h-5 w-5 text-zinc-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${meta.hoverColor}`}
                    />
                  </a>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Clean Floating Instagram QR */}
        <div className="lg:col-span-5 flex flex-col items-center lg:items-end">
          <div className="w-full max-w-[260px] sm:max-w-[300px]">
            <img
              src="/images/instagram-qr.jpg"
              alt="Código QR de Instagram"
              className="w-full rounded-2xl object-cover shadow-2xl shadow-orange-500/15"
            />
            <p className="mt-3 text-center text-[11px] font-medium tracking-[0.2em] text-zinc-400">
              ESCANEA PARA SEGUIRNOS
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
