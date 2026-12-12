"use client";

import { useState } from "react";
import Link from "next/link";
import { Lock, Menu, X } from "lucide-react";

interface NavbarProps {
  mapsUrl?: string;
  eventsHref?: string;
  homeLinks?: boolean;
}

export function Navbar({
  mapsUrl = "https://maps.google.com/?q=Calle+44+Urbanizacion+Tayrona+Tamaca+Santa+Marta",
  eventsHref = "#galeria",
  homeLinks = false,
}: NavbarProps) {
  const [open, setOpen] = useState(false);
  const redesHref = homeLinks ? "/#redes" : "#redes";

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-white/10 bg-zinc-950/75 backdrop-blur-md">
      <div className="flex h-16 w-full items-center justify-between px-5 sm:px-8 lg:px-14 2xl:px-20">
        <Link
          href="/"
          onClick={() => setOpen(false)}
          className="flex items-center gap-3 group"
        >
          <img
            src="/images/logo.png"
            alt="Sunset Bar Logo"
            className="h-10 w-10 sm:h-11 sm:w-11 rounded-full object-cover ring-1 ring-orange-500/50 transition group-hover:scale-105"
          />
          <div className="leading-none">
            <span className="font-script text-lg sm:text-xl bg-gradient-to-r from-amber-300 via-orange-400 to-rose-500 bg-clip-text text-transparent">
              Sunset
            </span>
            <span className="block text-[9px] sm:text-[10px] font-semibold tracking-[0.35em] text-zinc-400">
              BAR · SANTA MARTA
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8 lg:gap-10 text-xs font-semibold uppercase tracking-[0.2em] text-zinc-300">
          <Link href="/" className="hover:text-orange-400 transition">
            Inicio
          </Link>
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-orange-400 transition"
          >
            Cómo llegar
          </a>
          <a href={eventsHref} className="hover:text-orange-400 transition">
            Eventos
          </a>
          <Link href="/concursos" className="hover:text-amber-400 transition">
            Concursos
          </Link>
          <Link href="/afiliados" className="hover:text-orange-400 transition">
            Afiliados
          </Link>
          <a href={redesHref} className="hover:text-orange-400 transition">
            Redes
          </a>
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href="/admin"
            onClick={() => setOpen(false)}
            className="inline-flex items-center gap-2 rounded-full border border-orange-500/40 bg-orange-500/10 px-3.5 sm:px-4 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-orange-300 transition hover:bg-orange-500 hover:text-zinc-950"
          >
            <Lock className="h-3.5 w-3.5" />
            Admin
          </Link>

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={open}
            className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-zinc-900/70 text-zinc-200 transition hover:border-orange-400 hover:text-orange-400"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {open && (
        <nav className="md:hidden border-t border-white/10 bg-zinc-950/95 backdrop-blur-xl px-5 py-4 divide-y divide-white/10">
          <Link
            href="/"
            onClick={() => setOpen(false)}
            className="block py-3.5 text-sm font-semibold uppercase tracking-[0.2em] text-zinc-200 hover:text-orange-400"
          >
            Inicio
          </Link>
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className="block py-3.5 text-sm font-semibold uppercase tracking-[0.2em] text-zinc-200 hover:text-orange-400"
          >
            Cómo llegar
          </a>
          <a
            href={eventsHref}
            onClick={() => setOpen(false)}
            className="block py-3.5 text-sm font-semibold uppercase tracking-[0.2em] text-zinc-200 hover:text-orange-400"
          >
            Eventos
          </a>
          <Link
            href="/concursos"
            onClick={() => setOpen(false)}
            className="block py-3.5 text-sm font-semibold uppercase tracking-[0.2em] text-amber-400 hover:text-amber-300"
          >
            Concursos
          </Link>
          <Link
            href="/afiliados"
            onClick={() => setOpen(false)}
            className="block py-3.5 text-sm font-semibold uppercase tracking-[0.2em] text-orange-400 hover:text-orange-300"
          >
            Afiliados
          </Link>
          <a
            href={redesHref}
            onClick={() => setOpen(false)}
            className="block py-3.5 text-sm font-semibold uppercase tracking-[0.2em] text-zinc-200 hover:text-orange-400"
          >
            Redes
          </a>
        </nav>
      )}
    </header>
  );
}
