"use client";

import { useEffect, useState } from "react";
import { Download, Share, X, PlusSquare } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISS_KEY = "sunset_pwa_dismissed_at";
const DISMISS_DAYS = 7;

export function PwaInstall() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [isIos, setIsIos] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [showIosHelp, setShowIosHelp] = useState(false);

  // Register service worker (production only)
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (standalone) {
      setInstalled(true);
      return;
    }

    const ua = navigator.userAgent;
    const ios =
      /iphone|ipad|ipod/i.test(ua) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    setIsIos(ios);

    const dismissedAt = Number(localStorage.getItem(DISMISS_KEY) || 0);
    const recentlyDismissed =
      Date.now() - dismissedAt < DISMISS_DAYS * 24 * 60 * 60 * 1000;

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
      if (!recentlyDismissed) setVisible(true);
    };
    const onInstalled = () => {
      setInstalled(true);
      setVisible(false);
      setDeferred(null);
    };

    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);

    // iOS Safari never fires beforeinstallprompt: show manual instructions
    if (ios && !recentlyDismissed) {
      const t = setTimeout(() => setVisible(true), 4000);
      return () => {
        clearTimeout(t);
        window.removeEventListener("beforeinstallprompt", onPrompt);
        window.removeEventListener("appinstalled", onInstalled);
      };
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const dismiss = () => {
    localStorage.setItem(DISMISS_KEY, String(Date.now()));
    setVisible(false);
    setShowIosHelp(false);
  };

  const install = async () => {
    if (deferred) {
      await deferred.prompt();
      const choice = await deferred.userChoice;
      setDeferred(null);
      if (choice.outcome === "accepted") {
        setVisible(false);
      } else {
        dismiss();
      }
      return;
    }
    if (isIos) setShowIosHelp(true);
  };

  if (installed || !visible) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 sm:w-[380px] z-[9990]">
      <div className="relative flex items-center gap-3.5 rounded-2xl border border-orange-500/40 bg-zinc-950/95 p-3.5 shadow-2xl shadow-orange-500/15 backdrop-blur-md">
        <img
          src="/icons/icon-192.png"
          alt=""
          className="h-12 w-12 shrink-0 rounded-full ring-1 ring-orange-500/50"
        />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-white leading-tight">
            Instala Sunset Bar
          </p>
          <p className="text-xs text-zinc-400 leading-snug">
            Acceso directo a eventos, Beer Challenge y Record Time.
          </p>
        </div>
        <button
          type="button"
          onClick={install}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 px-3.5 py-2 text-[11px] font-bold uppercase tracking-wider text-zinc-950 transition hover:brightness-110"
        >
          <Download className="h-3.5 w-3.5" />
          Instalar
        </button>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Cerrar"
          className="absolute -top-2 -right-2 rounded-full border border-white/15 bg-zinc-900 p-1 text-zinc-400 hover:text-white"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {showIosHelp && (
        <div className="mt-2 rounded-2xl border border-white/15 bg-zinc-950/95 p-4 text-xs text-zinc-300 shadow-2xl backdrop-blur-md">
          <p className="mb-2 font-bold text-white">Instalar en iPhone / iPad:</p>
          <ol className="space-y-1.5">
            <li className="flex items-center gap-2">
              <Share className="h-4 w-4 text-orange-400" />
              Toca <b>Compartir</b> en la barra de Safari.
            </li>
            <li className="flex items-center gap-2">
              <PlusSquare className="h-4 w-4 text-orange-400" />
              Elige <b>&ldquo;Agregar a pantalla de inicio&rdquo;</b>.
            </li>
          </ol>
        </div>
      )}
    </div>
  );
}
