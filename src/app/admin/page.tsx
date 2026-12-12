"use client";

import { useEffect, useState, FormEvent } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  CalendarDays,
  Crown,
  Film,
  GripVertical,
  Image as ImageIcon,
  Lock,
  LogOut,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Share2,
  Trash2,
  Trophy,
  Upload,
  Users,
  X,
} from "lucide-react";
import type {
  BannerConfig,
  ChallengeConfig,
  Contestant,
  EventItem,
  EventsSettings,
  GalleryItem,
  GallerySettings,
  GalleryTransition,
  PaidContestant,
  SocialConfig,
  SocialPlatform,
  StopwatchConfig,
} from "@/lib/db";
import { DigitalTime } from "@/components/DigitalTime";
import { AdminAffiliatesTab } from "@/components/AdminAffiliatesTab";
import { formatEventDate, getEventStatus } from "@/lib/events";

interface EventForm {
  name: string;
  startsAt: string;
  endsAt: string;
  location: string;
  price: string;
  description: string;
  ctaLabel: string;
  ctaUrl: string;
  galleryItemId: string;
  active: boolean;
}

const EMPTY_EVENT_FORM: EventForm = {
  name: "",
  startsAt: "",
  endsAt: "",
  location: "",
  price: "",
  description: "",
  ctaLabel: "",
  ctaUrl: "",
  galleryItemId: "",
  active: true,
};

export default function AdminPage() {
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");

  const [tab, setTab] = useState<
    "paid" | "leaderboard" | "events" | "gallery" | "socials" | "affiliates"
  >("paid");
  const [events, setEvents] = useState<EventItem[]>([]);
  const [eventsSettings, setEventsSettings] = useState<EventsSettings>({
    enabled: true,
    title: "",
    subtitle: "",
  });
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [editingContestantId, setEditingContestantId] = useState<string | null>(null);
  const [beerFilter, setBeerFilter] = useState<string>("all");
  const [draggedEventId, setDraggedEventId] = useState<string | null>(null);
  const [eventForm, setEventForm] = useState<EventForm>(EMPTY_EVENT_FORM);
  const [paidContestants, setPaidContestants] = useState<PaidContestant[]>([]);
  const [paidChallenge, setPaidChallenge] = useState<ChallengeConfig>({
    badge: "",
    title: "",
    description: "",
    emptyMessage: "",
  });
  const [contestants, setContestants] = useState<Contestant[]>([]);
  const [challenge, setChallenge] = useState<ChallengeConfig>({
    badge: "",
    title: "",
    description: "",
    emptyMessage: "",
  });
  const [stopwatch, setStopwatch] = useState<StopwatchConfig>({
    enabled: true,
    defaultMode: "stopwatch",
    countdownSeconds: 60,
    stopwatchLabel: "Record Time (00:00.000)",
    countdownLabel: "Reto 1 Minuto ($50K)",
  });
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [gallerySettings, setGallerySettings] = useState<GallerySettings>({
    intervalSeconds: 5,
    transition: "slide",
    showOverlay: true,
    showLeaderboardSlide: true,
  });
  const [socials, setSocials] = useState<SocialConfig>({
    locationText: "",
    description: "",
    links: [],
  });
  const [banner, setBanner] = useState<BannerConfig>({
    marqueeText: "",
    address: "",
    hours: "",
    whatsappNumber: "",
    whatsappUrl: "",
  });
  const [newPlatform, setNewPlatform] = useState<SocialPlatform>("instagram");
  const [newSocialLabel, setNewSocialLabel] = useState("");
  const [newSocialUrl, setNewSocialUrl] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [uploading, setUploading] = useState(false);

  // Paid contestant form
  const [pName, setPName] = useState("");
  const [pNickname, setPNickname] = useState("");
  const [pBeers, setPBeers] = useState("");
  const [pDrink, setPDrink] = useState("Club Colombia Dorada 330ml");
  const [pDate, setPDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [pPhoto, setPPhoto] = useState("");

  // Free contestant form
  const [name, setName] = useState("");
  const [nickname, setNickname] = useState("");
  const [timeSeconds, setTimeSeconds] = useState("");
  const [drink, setDrink] = useState("Club Colombia Dorada 330ml");
  const [eventDate, setEventDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [freePhoto, setFreePhoto] = useState("");

  // Gallery add / edit form
  const [editingGalleryId, setEditingGalleryId] = useState<string | null>(null);
  const [draggedGalleryId, setDraggedGalleryId] = useState<string | null>(null);
  const [gTitle, setGTitle] = useState("");
  const [gSubtitle, setGSubtitle] = useState("");
  const [gDate, setGDate] = useState("");
  const [gTag, setGTag] = useState("");
  const [gType, setGType] = useState<"image" | "video">("image");
  const [gUrl, setGUrl] = useState("");
  const [gMobileUrl, setGMobileUrl] = useState("");

  const loadData = async () => {
    const [pLbRes, pChRes, lbRes, chRes, swRes, galRes, galSetRes, banRes, evRes, evSetRes, socRes] =
      await Promise.all([
        fetch("/api/paid-leaderboard"),
        fetch("/api/paid-challenge"),
        fetch("/api/leaderboard"),
        fetch("/api/challenge"),
        fetch("/api/stopwatch"),
        fetch("/api/gallery"),
        fetch("/api/gallery/settings"),
        fetch("/api/banner"),
        fetch("/api/events"),
        fetch("/api/events/settings"),
        fetch("/api/socials"),
      ]);
    if (pLbRes.ok) setPaidContestants(await pLbRes.json());
    if (pChRes.ok) setPaidChallenge(await pChRes.json());
    if (lbRes.ok) setContestants(await lbRes.json());
    if (chRes.ok) setChallenge(await chRes.json());
    if (swRes.ok) setStopwatch(await swRes.json());
    if (galRes.ok) setGallery(await galRes.json());
    if (galSetRes.ok) setGallerySettings(await galSetRes.json());
    if (banRes.ok) setBanner(await banRes.json());
    if (evRes.ok) setEvents(await evRes.json());
    if (evSetRes.ok) setEventsSettings(await evSetRes.json());
    if (socRes.ok) setSocials(await socRes.json());
  };

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((data: { authenticated: boolean }) => {
        setAuthenticated(data.authenticated);
        if (data.authenticated) {
          void loadData();
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const uploadMedia = async (file: File): Promise<{ url: string; type: "image" | "video" } | null> => {
    setUploading(true);
    setStatusMsg("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      if (res.ok) {
        return (await res.json()) as { url: string; type: "image" | "video" };
      }
      setStatusMsg("No se pudo subir el archivo. Verifica el formato y tamaño (máx. 25 MB).");
      return null;
    } finally {
      setUploading(false);
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError("");
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    if (!res.ok) {
      const data = (await res.json()) as { error?: string };
      setAuthError(data.error || "Credenciales inválidas");
      return;
    }
    setAuthenticated(true);
    setPassword("");
    await loadData();
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setAuthenticated(false);
  };

  // --- PAID CHALLENGE ---
  const handleSavePaidChallenge = async (e: FormEvent) => {
    e.preventDefault();
    setStatusMsg("");
    const res = await fetch("/api/paid-challenge", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(paidChallenge),
    });
    if (res.ok) {
      setStatusMsg("Información del Beer Challenge $50K actualizada.");
      await loadData();
    }
  };

  const handleAddPaidContestant = async (e: FormEvent) => {
    e.preventDefault();
    setStatusMsg("");
    const res = await fetch("/api/paid-leaderboard", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: pName,
        nickname: pNickname,
        beersCount: Number(pBeers),
        drink: pDrink,
        eventDate: pDate,
        photoUrl: pPhoto || undefined,
      }),
    });
    if (res.ok) {
      setPName("");
      setPNickname("");
      setPBeers("");
      setPPhoto("");
      setStatusMsg("Participante registrado en Beer Challenge $50K.");
      await loadData();
    } else {
      const err = (await res.json()) as { error?: string };
      setStatusMsg(err.error || "Error al guardar.");
    }
  };

  const handleDeletePaidContestant = async (id: string) => {
    await fetch(`/api/paid-leaderboard/${id}`, { method: "DELETE" });
    await loadData();
  };

  // --- FREE CHALLENGE ---
  const handleSaveChallenge = async (e: FormEvent) => {
    e.preventDefault();
    setStatusMsg("");
    const res = await fetch("/api/challenge", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(challenge),
    });
    if (res.ok) {
      setStatusMsg("Información del evento gratuito actualizada.");
      await loadData();
    }
  };

  const handleSaveStopwatch = async (e: FormEvent) => {
    e.preventDefault();
    setStatusMsg("");
    const res = await fetch("/api/stopwatch", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(stopwatch),
    });
    if (res.ok) {
      setStatusMsg("Configuración del cronómetro guardada.");
      await loadData();
    }
  };

  const resetContestantForm = () => {
    setEditingContestantId(null);
    setName("");
    setNickname("");
    setTimeSeconds("");
    setFreePhoto("");
  };

  const handleEditContestant = (c: Contestant) => {
    setEditingContestantId(c.id);
    setName(c.name);
    setNickname(c.nickname ?? "");
    setTimeSeconds(String(c.timeSeconds));
    setDrink(c.drink);
    setEventDate(c.eventDate);
    setFreePhoto(c.photoUrl ?? "");
    setStatusMsg(`Editando tiempo de ${c.name}`);
  };

  const handleAddContestant = async (e: FormEvent) => {
    e.preventDefault();
    setStatusMsg("");
    const url = editingContestantId
      ? `/api/leaderboard/${editingContestantId}`
      : "/api/leaderboard";
    const method = editingContestantId ? "PATCH" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        nickname,
        timeSeconds: Number(timeSeconds),
        drink,
        eventDate,
        photoUrl: freePhoto || "",
      }),
    });
    if (res.ok) {
      resetContestantForm();
      setStatusMsg(
        editingContestantId
          ? "Tiempo actualizado correctamente."
          : "Concursante agregado al ranking Record Time."
      );
      await loadData();
    } else {
      const err = (await res.json()) as { error?: string };
      setStatusMsg(err.error || "Error al guardar.");
    }
  };

  const handleDeleteContestant = async (id: string) => {
    await fetch(`/api/leaderboard/${id}`, { method: "DELETE" });
    await loadData();
  };

  const handleResetContestantTimes = async () => {
    const scopeLabel =
      beerFilter === "all"
        ? "TODOS los participantes de Record Time"
        : `los participantes de "${beerFilter}"`;
    if (
      !confirm(
        `¿Reiniciar los tiempos a 0 para ${scopeLabel}?\nLos participantes quedarán guardados y solo volverán a mostrarse en público cuando les pongas un nuevo tiempo.`
      )
    ) {
      return;
    }
    const res = await fetch("/api/leaderboard/reset", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ beerCategory: beerFilter }),
    });
    if (res.ok) {
      const data = (await res.json()) as { resetCount?: number };
      setStatusMsg(
        `Tiempos reiniciados (${data.resetCount ?? 0} participante(s)). Siguen guardados en la lista.`
      );
      await loadData();
    }
  };

  // --- GALLERY ---
  const resetGalleryForm = () => {
    setEditingGalleryId(null);
    setGTitle("");
    setGSubtitle("");
    setGDate("");
    setGTag("");
    setGType("image");
    setGUrl("");
    setGMobileUrl("");
  };

  const startEditGallery = (item: GalleryItem) => {
    setEditingGalleryId(item.id);
    setGTitle(item.title);
    setGSubtitle(item.subtitle);
    setGDate(item.date);
    setGTag(item.tag);
    setGType(item.type);
    setGUrl(item.url);
    setGMobileUrl(item.mobileUrl || "");
    setStatusMsg(`Editando "${item.title}". Guarda los cambios cuando termines.`);
  };

  const handleSaveGalleryItem = async (e: FormEvent) => {
    e.preventDefault();
    setStatusMsg("");
    const payload = {
      title: gTitle,
      subtitle: gSubtitle,
      date: gDate,
      tag: gTag,
      type: gType,
      url: gUrl,
      mobileUrl: gMobileUrl,
    };

    const res = editingGalleryId
      ? await fetch(`/api/gallery/${editingGalleryId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        })
      : await fetch("/api/gallery", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

    if (res.ok) {
      setStatusMsg(
        editingGalleryId
          ? "Evento actualizado en la galería."
          : "Evento agregado a la galería full-screen."
      );
      resetGalleryForm();
      await loadData();
    } else {
      const err = (await res.json()) as { error?: string };
      setStatusMsg(err.error || "Error al guardar evento.");
    }
  };

  const handleDeleteGallery = async (id: string) => {
    await fetch(`/api/gallery/${id}`, { method: "DELETE" });
    if (editingGalleryId === id) resetGalleryForm();
    await loadData();
  };

  const persistGalleryOrder = async (nextItems: GalleryItem[]) => {
    setGallery(nextItems);
    const res = await fetch("/api/gallery/reorder", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: nextItems.map((i) => i.id) }),
    });
    if (res.ok) {
      setStatusMsg("Orden de la galería actualizado.");
    }
  };

  const handleGalleryDrop = (targetId: string) => {
    if (!draggedGalleryId || draggedGalleryId === targetId) {
      setDraggedGalleryId(null);
      return;
    }
    const fromIdx = gallery.findIndex((g) => g.id === draggedGalleryId);
    const toIdx = gallery.findIndex((g) => g.id === targetId);
    if (fromIdx === -1 || toIdx === -1) {
      setDraggedGalleryId(null);
      return;
    }
    const next = [...gallery];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    setDraggedGalleryId(null);
    void persistGalleryOrder(next);
  };

  const moveGalleryItem = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= gallery.length) return;
    const next = [...gallery];
    [next[index], next[target]] = [next[target], next[index]];
    void persistGalleryOrder(next);
  };

  const handleSaveGallerySettings = async (e: FormEvent) => {
    e.preventDefault();
    setStatusMsg("");
    const res = await fetch("/api/gallery/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(gallerySettings),
    });
    if (res.ok) {
      setStatusMsg("Configuración de transición y tiempo guardada.");
      await loadData();
    }
  };

  // --- EVENTS ---
  const resetEventForm = () => {
    setEditingEventId(null);
    setEventForm(EMPTY_EVENT_FORM);
  };

  const startEditEvent = (ev: EventItem) => {
    setEditingEventId(ev.id);
    setEventForm({
      name: ev.name,
      startsAt: ev.startsAt,
      endsAt: ev.endsAt ?? "",
      location: ev.location,
      price: ev.price,
      description: ev.description,
      ctaLabel: ev.ctaLabel,
      ctaUrl: ev.ctaUrl,
      galleryItemId: ev.galleryItemId ?? "",
      active: ev.active,
    });
    setStatusMsg(`Editando "${ev.name}". Guarda los cambios cuando termines.`);
  };

  const handleSaveEvent = async (e: FormEvent) => {
    e.preventDefault();
    setStatusMsg("");
    const res = await fetch(editingEventId ? `/api/events/${editingEventId}` : "/api/events", {
      method: editingEventId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(eventForm),
    });
    if (res.ok) {
      setStatusMsg(editingEventId ? "Evento actualizado." : "Evento creado.");
      resetEventForm();
      await loadData();
    } else {
      const err = (await res.json()) as { error?: string };
      setStatusMsg(err.error || "No se pudo guardar el evento.");
    }
  };

  const handleDeleteEvent = async (id: string) => {
    await fetch(`/api/events/${id}`, { method: "DELETE" });
    if (editingEventId === id) resetEventForm();
    await loadData();
  };

  const persistEventsOrder = async (nextItems: EventItem[]) => {
    setEvents(nextItems);
    const res = await fetch("/api/events/reorder", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: nextItems.map((e) => e.id) }),
    });
    if (res.ok) {
      setStatusMsg("Orden de eventos actualizado.");
    }
  };

  const handleEventDrop = (targetId: string) => {
    if (!draggedEventId || draggedEventId === targetId) {
      setDraggedEventId(null);
      return;
    }
    const fromIdx = events.findIndex((e) => e.id === draggedEventId);
    const toIdx = events.findIndex((e) => e.id === targetId);
    if (fromIdx === -1 || toIdx === -1) {
      setDraggedEventId(null);
      return;
    }
    const next = [...events];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    setDraggedEventId(null);
    void persistEventsOrder(next);
  };

  const moveEventItem = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= events.length) return;
    const next = [...events];
    [next[index], next[target]] = [next[target], next[index]];
    void persistEventsOrder(next);
  };

  const handleSaveEventsSettings = async (e: FormEvent) => {
    e.preventDefault();
    setStatusMsg("");
    const res = await fetch("/api/events/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(eventsSettings),
    });
    if (res.ok) {
      setStatusMsg("Configuración de la sección Eventos guardada.");
      await loadData();
    } else {
      setStatusMsg("No se pudo guardar la configuración de eventos.");
    }
  };

  // --- BANNER & SOCIALS ---
  const handleSaveBanner = async (e: FormEvent) => {
    e.preventDefault();
    setStatusMsg("");
    const res = await fetch("/api/banner", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(banner),
    });
    if (res.ok) {
      setStatusMsg("Franja animada e información rápida actualizadas.");
      await loadData();
    } else {
      const err = (await res.json()) as { error?: string };
      setStatusMsg(err.error || "No se pudo guardar la franja.");
    }
  };

  const handleSaveSocials = async (e: FormEvent) => {
    e.preventDefault();
    setStatusMsg("");
    const res = await fetch("/api/socials", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(socials),
    });
    if (res.ok) {
      setStatusMsg("Redes sociales y ubicación actualizadas.");
      await loadData();
    } else {
      const err = (await res.json()) as { error?: string };
      setStatusMsg(err.error || "No se pudieron guardar los cambios.");
    }
  };

  const handleAddSocialLink = () => {
    if (!newSocialUrl.trim()) {
      setStatusMsg("Ingresa una URL válida (https://...) para añadir la red.");
      return;
    }
    setSocials((prev) => ({
      ...prev,
      links: [
        ...prev.links,
        {
          id: `tmp-${Date.now()}`,
          platform: newPlatform,
          label: newSocialLabel.trim() || newPlatform,
          url: newSocialUrl.trim(),
        },
      ],
    }));
    setNewSocialLabel("");
    setNewSocialUrl("");
    setStatusMsg("Red añadida a la lista. Haz clic en 'Guardar Redes' para publicar.");
  };

  const handleRemoveSocialLink = (id: string) => {
    setSocials((prev) => ({
      ...prev,
      links: prev.links.filter((l) => l.id !== id),
    }));
    setStatusMsg("Red quitada. Haz clic en 'Guardar Redes' para confirmar.");
  };

  const handleUpdateSocialLink = (
    id: string,
    field: "platform" | "label" | "url",
    value: string
  ) => {
    setSocials((prev) => ({
      ...prev,
      links: prev.links.map((l) => (l.id === id ? { ...l, [field]: value } : l)),
    }));
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#09090b] text-zinc-400">
        Cargando...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#09090b] px-4">
        <div className="w-full max-w-md rounded-3xl border border-white/10 bg-zinc-900/80 p-8 shadow-2xl">
          <div className="flex flex-col items-center text-center">
            <img
              src="/images/logo.png"
              alt="Sunset Bar"
              className="h-20 w-20 rounded-full ring-2 ring-orange-500/50"
            />
            <h1 className="mt-4 font-display text-4xl tracking-wide text-white">
              PANEL <span className="text-orange-400">ADMIN</span>
            </h1>
            <p className="mt-1 text-sm text-zinc-400">
              Inicia sesión para gestionar los retos, galería y redes.
            </p>
          </div>

          <form onSubmit={handleLogin} className="mt-8 space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Usuario
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-zinc-950 px-4 py-3 text-sm text-white outline-none focus:border-orange-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Contraseña
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-zinc-950 px-4 py-3 text-sm text-white outline-none focus:border-orange-500"
              />
            </div>

            {authError && (
              <p className="rounded-xl bg-rose-500/15 px-3 py-2 text-xs text-rose-300">
                {authError}
              </p>
            )}

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 py-3 text-sm font-bold uppercase tracking-wider text-zinc-950 transition hover:brightness-110"
            >
              <Lock className="h-4 w-4" />
              Iniciar Sesión
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-orange-400"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Volver a Sunset Bar
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100">
      <header className="border-b border-white/10 bg-zinc-950/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <img
              src="/images/logo.png"
              alt="Sunset Bar"
              className="h-10 w-10 rounded-full ring-1 ring-orange-500/50"
            />
            <div>
              <h1 className="font-display text-2xl tracking-wide text-white leading-none">
                SUNSET BAR <span className="text-orange-400">ADMIN</span>
              </h1>
              <Link href="/" className="text-xs text-zinc-400 hover:text-orange-300">
                ← Ver sitio público
              </Link>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-1.5 text-xs font-semibold text-zinc-300 transition hover:border-rose-400 hover:text-rose-300"
          >
            <LogOut className="h-3.5 w-3.5" />
            Cerrar sesión
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        {/* Tabs */}
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setTab("paid")}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition ${
              tab === "paid"
                ? "bg-amber-400 text-zinc-950"
                : "border border-white/10 bg-zinc-900 text-zinc-300 hover:border-amber-400/40"
            }`}
          >
            <Crown className="h-4 w-4" />
            Challenge $50K ({paidContestants.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("leaderboard")}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition ${
              tab === "leaderboard"
                ? "bg-orange-500 text-zinc-950"
                : "border border-white/10 bg-zinc-900 text-zinc-300 hover:border-orange-500/40"
            }`}
          >
            <Trophy className="h-4 w-4" />
            Record Time Gratis ({contestants.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("events")}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition ${
              tab === "events"
                ? "bg-orange-500 text-zinc-950"
                : "border border-white/10 bg-zinc-900 text-zinc-300 hover:border-orange-500/40"
            }`}
          >
            <CalendarDays className="h-4 w-4" />
            Eventos ({events.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("gallery")}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition ${
              tab === "gallery"
                ? "bg-orange-500 text-zinc-950"
                : "border border-white/10 bg-zinc-900 text-zinc-300 hover:border-orange-500/40"
            }`}
          >
            <Film className="h-4 w-4" />
            Galería ({gallery.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("socials")}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition ${
              tab === "socials"
                ? "bg-orange-500 text-zinc-950"
                : "border border-white/10 bg-zinc-900 text-zinc-300 hover:border-orange-500/40"
            }`}
          >
            <Share2 className="h-4 w-4" />
            Redes y Ubicación
          </button>
          <button
            type="button"
            onClick={() => setTab("affiliates")}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition ${
              tab === "affiliates"
                ? "bg-orange-500 text-zinc-950"
                : "border border-white/10 bg-zinc-900 text-zinc-300 hover:border-orange-500/40"
            }`}
          >
            <Users className="h-4 w-4" />
            Afiliados
          </button>
        </div>

        {statusMsg && (
          <div className="mt-6 rounded-2xl border border-orange-500/30 bg-orange-500/10 px-4 py-3 text-sm text-orange-200">
            {statusMsg}
          </div>
        )}

        {/* TAB 1: PAID CHALLENGE ($50K - 1 MINUTO) */}
        {tab === "paid" && (
          <div className="mt-8 space-y-8">
            <form
              onSubmit={handleSavePaidChallenge}
              className="space-y-4 rounded-3xl border border-amber-500/20 bg-zinc-900/60 p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-2xl tracking-wide text-white">
                  INFORMACIÓN DEL <span className="text-amber-400">EVENTO PAGO ($50K)</span>
                </h2>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold uppercase tracking-wider text-zinc-950 transition hover:brightness-110"
                >
                  <Save className="h-3.5 w-3.5" />
                  Guardar Evento
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs text-zinc-400">Etiqueta (ej. Inscripción $50K · 1 Minuto)</label>
                  <input
                    value={paidChallenge.badge}
                    onChange={(e) => setPaidChallenge({ ...paidChallenge, badge: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400">Título principal</label>
                  <input
                    value={paidChallenge.title}
                    onChange={(e) => setPaidChallenge({ ...paidChallenge, title: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400">Descripción</label>
                  <input
                    value={paidChallenge.description}
                    onChange={(e) =>
                      setPaidChallenge({ ...paidChallenge, description: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400">Mensaje si no hay participantes</label>
                  <input
                    value={paidChallenge.emptyMessage}
                    onChange={(e) =>
                      setPaidChallenge({ ...paidChallenge, emptyMessage: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400"
                  />
                </div>
              </div>
            </form>

            <div className="grid gap-8 lg:grid-cols-5">
              <form
                onSubmit={handleAddPaidContestant}
                className="lg:col-span-2 space-y-4 rounded-3xl border border-white/10 bg-zinc-900/60 p-6 h-fit"
              >
                <h2 className="font-display text-2xl tracking-wide text-white">
                  REGISTRAR <span className="text-amber-400">PARTICIPANTE</span>
                </h2>

                <div>
                  <label className="block text-xs text-zinc-400">Nombre *</label>
                  <input
                    required
                    value={pName}
                    onChange={(e) => setPName(e.target.value)}
                    placeholder="Ej. Juan Carlos"
                    className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-xs text-zinc-400">Apodo (opcional)</label>
                  <input
                    value={pNickname}
                    onChange={(e) => setPNickname(e.target.value)}
                    placeholder="Ej. El Tanque"
                    className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-zinc-400">Cervezas en 1 min *</label>
                    <input
                      required
                      type="number"
                      step="0.5"
                      min="0.5"
                      value={pBeers}
                      onChange={(e) => setPBeers(e.target.value)}
                      placeholder="4"
                      className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400">Fecha</label>
                    <input
                      type="date"
                      value={pDate}
                      onChange={(e) => setPDate(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-zinc-400">Cerveza</label>
                  <input
                    value={pDrink}
                    onChange={(e) => setPDrink(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-xs text-zinc-400">
                    Foto del participante (visible en el Top 3)
                  </label>
                  <label className="mt-1 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-amber-400/40 bg-zinc-950 px-3 py-2.5 text-xs text-zinc-300 hover:border-amber-400">
                    <Upload className="h-4 w-4 text-amber-400" />
                    {uploading ? "Subiendo..." : pPhoto ? "Foto cargada ✓ (cambiar)" : "Subir foto"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const data = await uploadMedia(f);
                        if (data) setPPhoto(data.url);
                      }}
                    />
                  </label>
                </div>

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 py-3 text-sm font-bold uppercase tracking-wider text-zinc-950 transition hover:brightness-110"
                >
                  <Plus className="h-4 w-4" />
                  Registrar en $50K
                </button>
              </form>

              <div className="lg:col-span-3 space-y-3">
                {paidContestants.map((c, idx) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between rounded-2xl border border-white/10 bg-zinc-900/50 px-5 py-4"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-display text-2xl text-amber-400 w-8">#{idx + 1}</span>
                      {c.photoUrl && (
                        <img
                          src={c.photoUrl}
                          alt={c.name}
                          className="h-10 w-10 rounded-full object-cover ring-1 ring-amber-400/60"
                        />
                      )}
                      <div>
                        <div className="font-semibold text-white">
                          {c.name}{" "}
                          {c.nickname && (
                            <span className="text-xs text-orange-300">({c.nickname})</span>
                          )}
                        </div>
                        <div className="text-xs text-zinc-400">
                          {c.drink} · {c.eventDate}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <span className="font-mono text-lg font-bold text-amber-400">
                        {c.beersCount} 🍺
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeletePaidContestant(c.id)}
                        aria-label="Eliminar"
                        className="rounded-lg p-2 text-zinc-500 transition hover:bg-rose-500/15 hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: FREE LEADERBOARD (RECORD TIME) */}
        {tab === "leaderboard" && (
          <div className="mt-8 space-y-8">
            <form
              onSubmit={handleSaveChallenge}
              className="space-y-4 rounded-3xl border border-white/10 bg-zinc-900/60 p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-2xl tracking-wide text-white">
                  INFORMACIÓN DEL <span className="text-orange-400">EVENTO GRATUITO</span>
                </h2>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-4 py-2 text-xs font-bold uppercase tracking-wider text-zinc-950 transition hover:brightness-110"
                >
                  <Save className="h-3.5 w-3.5" />
                  Guardar Evento
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs text-zinc-400">Etiqueta / Nombre del reto</label>
                  <input
                    value={challenge.badge}
                    onChange={(e) => setChallenge({ ...challenge, badge: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400">Título principal</label>
                  <input
                    value={challenge.title}
                    onChange={(e) => setChallenge({ ...challenge, title: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400">Descripción</label>
                  <input
                    value={challenge.description}
                    onChange={(e) => setChallenge({ ...challenge, description: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400">Mensaje cuando no hay tiempos</label>
                  <input
                    value={challenge.emptyMessage}
                    onChange={(e) => setChallenge({ ...challenge, emptyMessage: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-orange-500"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-zinc-400 mb-1.5">
                    3 Tipos de Cerveza para Record Time (categorías)
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {[0, 1, 2].map((i) => {
                      const cats =
                        challenge.beerCategories && challenge.beerCategories.length === 3
                          ? challenge.beerCategories
                          : [
                              challenge.beerCategories?.[0] ?? "Águila",
                              challenge.beerCategories?.[1] ?? "Club Colombia",
                              challenge.beerCategories?.[2] ?? "Corona",
                            ];
                      return (
                        <input
                          key={i}
                          value={cats[i]}
                          onChange={(e) => {
                            const next = [...cats];
                            next[i] = e.target.value;
                            setChallenge({ ...challenge, beerCategories: next });
                          }}
                          placeholder={`Cerveza ${i + 1}`}
                          className="w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-orange-500"
                        />
                      );
                    })}
                  </div>
                </div>
              </div>
            </form>

            {/* Stopwatch Configuration */}
            <form
              onSubmit={handleSaveStopwatch}
              className="space-y-4 rounded-3xl border border-white/10 bg-zinc-900/60 p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-2xl tracking-wide text-white">
                  CONFIGURACIÓN DEL <span className="text-orange-400">CRONÓMETRO</span>
                </h2>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-4 py-2 text-xs font-bold uppercase tracking-wider text-zinc-950 transition hover:brightness-110"
                >
                  <Save className="h-3.5 w-3.5" />
                  Guardar Cronómetro
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-12 items-end">
                <div className="sm:col-span-3 flex items-center gap-2.5 pb-2.5">
                  <input
                    id="swEnabled"
                    type="checkbox"
                    checked={stopwatch.enabled}
                    onChange={(e) =>
                      setStopwatch({ ...stopwatch, enabled: e.target.checked })
                    }
                    className="h-4 w-4 accent-orange-500"
                  />
                  <label htmlFor="swEnabled" className="text-xs text-zinc-300 cursor-pointer">
                    Mostrar cronómetro en la web
                  </label>
                </div>

                <div className="sm:col-span-3">
                  <label className="block text-xs text-zinc-400">Modo por defecto</label>
                  <select
                    value={stopwatch.defaultMode}
                    onChange={(e) =>
                      setStopwatch({
                        ...stopwatch,
                        defaultMode: e.target.value as "stopwatch" | "countdown",
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-orange-500"
                  >
                    <option value="stopwatch">Ascendente (Record Time)</option>
                    <option value="countdown">Cuenta regresiva</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs text-zinc-400">Cuenta regresiva (seg)</label>
                  <input
                    type="number"
                    min={5}
                    max={3600}
                    value={stopwatch.countdownSeconds}
                    onChange={(e) =>
                      setStopwatch({
                        ...stopwatch,
                        countdownSeconds: Number(e.target.value),
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-orange-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs text-zinc-400">Etiqueta ascendente</label>
                  <input
                    value={stopwatch.stopwatchLabel}
                    onChange={(e) =>
                      setStopwatch({ ...stopwatch, stopwatchLabel: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950 px-3 py-2.5 text-sm text-white outline-none focus:border-orange-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs text-zinc-400">Etiqueta regresiva</label>
                  <input
                    value={stopwatch.countdownLabel}
                    onChange={(e) =>
                      setStopwatch({ ...stopwatch, countdownLabel: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950 px-3 py-2.5 text-sm text-white outline-none focus:border-orange-500"
                  />
                </div>
              </div>
            </form>

            <div className="grid gap-8 lg:grid-cols-5">
              <form
                onSubmit={handleAddContestant}
                className="lg:col-span-2 space-y-4 rounded-3xl border border-white/10 bg-zinc-900/60 p-6 h-fit"
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-2xl tracking-wide text-white">
                    {editingContestantId ? "EDITAR" : "NUEVO"}{" "}
                    <span className="text-orange-400">TIEMPO</span>
                  </h2>
                  {editingContestantId && (
                    <button
                      type="button"
                      onClick={resetContestantForm}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1 text-xs text-zinc-300 hover:border-orange-400"
                    >
                      <X className="h-3.5 w-3.5" />
                      Cancelar
                    </button>
                  )}
                </div>

                <div>
                  <label className="block text-xs text-zinc-400">Nombre del concursante *</label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ej. Carlos Pérez"
                    className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-xs text-zinc-400">Apodo (opcional)</label>
                  <input
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    placeholder="Ej. El Rayo"
                    className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-orange-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-zinc-400">Tiempo (seg.ms) *</label>
                    <input
                      required
                      type="number"
                      step="0.001"
                      min="0.001"
                      value={timeSeconds}
                      onChange={(e) => setTimeSeconds(e.target.value)}
                      placeholder="3.450"
                      className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-orange-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400">Fecha</label>
                    <input
                      type="date"
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-orange-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-zinc-400">Cerveza / Bebida</label>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {(challenge.beerCategories?.length
                      ? challenge.beerCategories
                      : ["Águila", "Club Colombia", "Corona"]
                    ).map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setDrink(cat)}
                        className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider transition ${
                          drink.toLowerCase().includes(cat.toLowerCase())
                            ? "bg-orange-500 text-zinc-950"
                            : "border border-white/15 bg-zinc-950 text-zinc-300 hover:border-orange-400"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                  <input
                    value={drink}
                    onChange={(e) => setDrink(e.target.value)}
                    placeholder="Ej. Águila Light 330ml"
                    className="mt-2 w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-xs text-zinc-400">
                    Foto del participante (visible en el Top 3)
                  </label>
                  <label className="mt-1 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-orange-500/40 bg-zinc-950 px-3 py-2.5 text-xs text-zinc-300 hover:border-orange-400">
                    <Upload className="h-4 w-4 text-orange-400" />
                    {uploading
                      ? "Subiendo..."
                      : freePhoto
                      ? "Foto cargada ✓ (cambiar)"
                      : "Subir foto"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const data = await uploadMedia(f);
                        if (data) setFreePhoto(data.url);
                      }}
                    />
                  </label>
                </div>

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 py-3 text-sm font-bold uppercase tracking-wider text-zinc-950 transition hover:brightness-110"
                >
                  {editingContestantId ? (
                    <>
                      <Save className="h-4 w-4" />
                      Guardar Cambios
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" />
                      Registrar Tiempo
                    </>
                  )}
                </button>
              </form>

              <div className="lg:col-span-3 space-y-3">
                {/* Beer filter tabs in backend */}
                <div className="flex flex-wrap items-center gap-2 pb-1">
                  <button
                    type="button"
                    onClick={() => setBeerFilter("all")}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider transition ${
                      beerFilter === "all"
                        ? "bg-orange-500 text-zinc-950"
                        : "border border-white/10 bg-zinc-900 text-zinc-300 hover:border-orange-400"
                    }`}
                  >
                    Todas ({contestants.length})
                  </button>
                  {(challenge.beerCategories?.length
                    ? challenge.beerCategories
                    : ["Águila", "Club Colombia", "Corona"]
                  ).map((cat) => {
                    const norm = (s: string) =>
                      s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
                    const count = contestants.filter((c) =>
                      norm(c.drink).includes(norm(cat))
                    ).length;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setBeerFilter(cat)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider transition ${
                          beerFilter === cat
                            ? "bg-orange-500 text-zinc-950"
                            : "border border-white/10 bg-zinc-900 text-zinc-300 hover:border-orange-400"
                        }`}
                      >
                        {cat} ({count})
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={handleResetContestantTimes}
                    className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/10 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-amber-300 hover:bg-amber-500/20 transition"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reiniciar tiempos
                  </button>
                </div>

                {contestants
                  .filter((c) => {
                    if (beerFilter === "all") return true;
                    const norm = (s: string) =>
                      s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
                    return norm(c.drink).includes(norm(beerFilter));
                  })
                  .sort((a, b) => {
                    if (a.timeSeconds > 0 && b.timeSeconds <= 0) return -1;
                    if (a.timeSeconds <= 0 && b.timeSeconds > 0) return 1;
                    return a.timeSeconds - b.timeSeconds;
                  })
                  .map((c, idx) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between rounded-2xl border border-white/10 bg-zinc-900/50 px-5 py-4"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-display text-2xl text-amber-400 w-8">#{idx + 1}</span>
                      {c.photoUrl && (
                        <img
                          src={c.photoUrl}
                          alt={c.name}
                          className="h-10 w-10 rounded-full object-cover ring-1 ring-orange-400/60"
                        />
                      )}
                      <div>
                        <div className="font-semibold text-white">
                          {c.name}{" "}
                          {c.nickname && (
                            <span className="text-xs text-orange-300">({c.nickname})</span>
                          )}
                        </div>
                        <div className="text-xs text-zinc-400">
                          {c.drink} · {c.eventDate}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {c.timeSeconds > 0 ? (
                        <span className="text-xl text-orange-400 mr-2">
                          <DigitalTime seconds={c.timeSeconds} />
                        </span>
                      ) : (
                        <span className="mr-2 rounded-full border border-zinc-700 bg-zinc-800 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                          Sin tiempo
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => handleEditContestant(c)}
                        aria-label="Editar"
                        className="rounded-lg p-2 text-zinc-400 transition hover:bg-orange-500/15 hover:text-orange-400"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteContestant(c.id)}
                        aria-label="Eliminar"
                        className="rounded-lg p-2 text-zinc-500 transition hover:bg-rose-500/15 hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB: EVENTS (countdown section shown under the marquee) */}
        {tab === "events" && (
          <div className="mt-8 space-y-8">
            <form
              onSubmit={handleSaveEventsSettings}
              className="grid items-end gap-4 rounded-3xl border border-white/10 bg-zinc-900/60 p-6 sm:grid-cols-12"
            >
              <div className="sm:col-span-4">
                <label className="block text-xs text-zinc-400">Título de la sección</label>
                <input
                  value={eventsSettings.title}
                  onChange={(e) => setEventsSettings({ ...eventsSettings, title: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-orange-500"
                />
              </div>
              <div className="sm:col-span-4">
                <label className="block text-xs text-zinc-400">Subtítulo (opcional)</label>
                <input
                  value={eventsSettings.subtitle}
                  onChange={(e) =>
                    setEventsSettings({ ...eventsSettings, subtitle: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-orange-500"
                />
              </div>
              <div className="flex items-center gap-2.5 pb-2.5 sm:col-span-2">
                <input
                  id="eventsEnabled"
                  type="checkbox"
                  checked={eventsSettings.enabled}
                  onChange={(e) =>
                    setEventsSettings({ ...eventsSettings, enabled: e.target.checked })
                  }
                  className="h-4 w-4 accent-orange-500"
                />
                <label htmlFor="eventsEnabled" className="cursor-pointer text-xs text-zinc-300">
                  Mostrar sección
                </label>
              </div>
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-orange-500 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-zinc-950 transition hover:brightness-110"
                >
                  <Save className="h-3.5 w-3.5" />
                  Guardar
                </button>
              </div>
            </form>

            <div className="grid gap-8 lg:grid-cols-5">
              <form
                onSubmit={handleSaveEvent}
                className="h-fit space-y-4 rounded-3xl border border-white/10 bg-zinc-900/60 p-6 lg:col-span-2"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-2xl tracking-wide text-white">
                    {editingEventId ? (
                      <>
                        EDITAR <span className="text-amber-400">EVENTO</span>
                      </>
                    ) : (
                      <>
                        NUEVO <span className="text-orange-400">EVENTO</span>
                      </>
                    )}
                  </h2>
                  {editingEventId && (
                    <button
                      type="button"
                      onClick={resetEventForm}
                      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-zinc-400 hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" /> Cancelar
                    </button>
                  )}
                </div>

                <div>
                  <label className="block text-xs text-zinc-400">Nombre del evento *</label>
                  <input
                    required
                    value={eventForm.name}
                    onChange={(e) => setEventForm({ ...eventForm, name: e.target.value })}
                    placeholder="SUNSET PARTY"
                    className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-orange-500"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs text-zinc-400">Inicio * (hora Colombia)</label>
                    <input
                      required
                      type="datetime-local"
                      value={eventForm.startsAt}
                      onChange={(e) => setEventForm({ ...eventForm, startsAt: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-orange-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400">Fin (opcional)</label>
                    <input
                      type="datetime-local"
                      value={eventForm.endsAt}
                      onChange={(e) => setEventForm({ ...eventForm, endsAt: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-orange-500"
                    />
                  </div>
                </div>
                <p className="-mt-2 text-[11px] text-zinc-500">
                  Sin hora de fin, el evento se muestra &ldquo;en vivo&rdquo; durante 6 horas y luego
                  desaparece solo.
                </p>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs text-zinc-400">Lugar (opcional)</label>
                    <input
                      value={eventForm.location}
                      onChange={(e) => setEventForm({ ...eventForm, location: e.target.value })}
                      placeholder="Sunset Bar · Terraza"
                      className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-orange-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400">Precio / Entrada (opcional)</label>
                    <input
                      value={eventForm.price}
                      onChange={(e) => setEventForm({ ...eventForm, price: e.target.value })}
                      placeholder="Entrada libre"
                      className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-orange-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-zinc-400">Descripción (opcional)</label>
                  <textarea
                    rows={3}
                    value={eventForm.description}
                    onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })}
                    placeholder="DJ en vivo, promos 2x1 y premios para el Beer Challenge."
                    className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-xs text-zinc-400">
                    Imagen de la galería (flyer)
                  </label>
                  <select
                    value={eventForm.galleryItemId}
                    onChange={(e) => setEventForm({ ...eventForm, galleryItemId: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-orange-500"
                  >
                    <option value="">Sin imagen</option>
                    {gallery.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.title}
                      </option>
                    ))}
                  </select>
                  <p className="mt-1 text-[11px] text-zinc-500">
                    La imagen no se repite: se muestra solo en la galería (sin texto encima) y el
                    botón &ldquo;Ver flyer&rdquo; lleva hasta ella.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs text-zinc-400">Texto del botón</label>
                    <input
                      value={eventForm.ctaLabel}
                      onChange={(e) => setEventForm({ ...eventForm, ctaLabel: e.target.value })}
                      placeholder="Reservar mesa"
                      className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-orange-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400">Enlace del botón</label>
                    <input
                      value={eventForm.ctaUrl}
                      onChange={(e) => setEventForm({ ...eventForm, ctaUrl: e.target.value })}
                      placeholder="Vacío = WhatsApp del bar"
                      className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-orange-500"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <input
                    id="eventActive"
                    type="checkbox"
                    checked={eventForm.active}
                    onChange={(e) => setEventForm({ ...eventForm, active: e.target.checked })}
                    className="h-4 w-4 accent-orange-500"
                  />
                  <label htmlFor="eventActive" className="cursor-pointer text-xs text-zinc-300">
                    Visible en la web
                  </label>
                </div>

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 py-3 text-sm font-bold uppercase tracking-wider text-zinc-950 transition hover:brightness-110"
                >
                  {editingEventId ? (
                    <>
                      <Save className="h-4 w-4" /> Guardar Cambios
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" /> Crear Evento
                    </>
                  )}
                </button>
              </form>

              <div className="space-y-3 lg:col-span-3">
                {events.length > 1 && (
                  <p className="text-xs text-zinc-400">
                    Arrastra los eventos (o usa las flechas ↑ ↓) para elegir cuál aparece primero.
                  </p>
                )}
                {events.length === 0 && (
                  <p className="rounded-2xl border border-dashed border-white/15 p-6 text-sm text-zinc-400">
                    Aún no hay eventos. Crea el primero y aparecerá con su temporizador entre la cinta
                    y la información de ubicación. Si no hay eventos próximos, la sección se oculta sola.
                  </p>
                )}
                {events.map((ev, idx) => {
                    const status = getEventStatus(ev, Date.now());
                    const linked = gallery.find((g) => g.id === ev.galleryItemId);
                    return (
                      <div
                        key={ev.id}
                        draggable
                        onDragStart={() => setDraggedEventId(ev.id)}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={() => handleEventDrop(ev.id)}
                        onDragEnd={() => setDraggedEventId(null)}
                        className={`flex items-center justify-between gap-3 rounded-2xl border p-4 transition cursor-grab active:cursor-grabbing ${
                          draggedEventId === ev.id
                            ? "opacity-50 border-orange-400"
                            : editingEventId === ev.id
                            ? "border-amber-400 bg-amber-500/10"
                            : "border-white/10 bg-zinc-900/50 hover:border-white/20"
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <GripVertical className="h-5 w-5 shrink-0 text-zinc-500" />
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                                  status === "live"
                                    ? "bg-emerald-500/15 text-emerald-300"
                                    : status === "upcoming"
                                    ? "bg-amber-500/15 text-amber-300"
                                    : "bg-zinc-700/40 text-zinc-400"
                                }`}
                              >
                                {status === "live"
                                  ? "En vivo"
                                  : status === "upcoming"
                                  ? "Próximo"
                                  : "Finalizado"}
                              </span>
                              {!ev.active && (
                                <span className="rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-semibold text-rose-300">
                                  Oculto
                                </span>
                              )}
                              {linked && (
                                <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                                  Flyer ✓
                                </span>
                              )}
                            </div>
                            <div className="mt-1 truncate font-semibold text-white">{ev.name}</div>
                            <div className="truncate text-xs capitalize text-zinc-400">
                              {formatEventDate(ev.startsAt)}
                            </div>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            onClick={() => moveEventItem(idx, -1)}
                            disabled={idx === 0}
                            aria-label="Subir evento"
                            className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-white/10 hover:text-white disabled:opacity-25"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveEventItem(idx, 1)}
                            disabled={idx === events.length - 1}
                            aria-label="Bajar evento"
                            className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-white/10 hover:text-white disabled:opacity-25"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => startEditEvent(ev)}
                            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-xs font-semibold text-amber-300 transition hover:bg-amber-400/15"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteEvent(ev.id)}
                            aria-label="Eliminar evento"
                            className="rounded-lg p-2 text-zinc-500 transition hover:bg-rose-500/15 hover:text-rose-400"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: GALLERY */}
        {tab === "gallery" && (
          <div className="mt-8 space-y-8">
            <form
              onSubmit={handleSaveGallerySettings}
              className="grid gap-4 sm:grid-cols-12 items-end rounded-3xl border border-white/10 bg-zinc-900/60 p-6"
            >
              <div className="sm:col-span-3">
                <label className="block text-xs text-zinc-400">
                  Tiempo por imagen/video (segundos)
                </label>
                <input
                  type="number"
                  min={2}
                  max={60}
                  value={gallerySettings.intervalSeconds}
                  onChange={(e) =>
                    setGallerySettings({
                      ...gallerySettings,
                      intervalSeconds: Number(e.target.value),
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-orange-500"
                />
              </div>

              <div className="sm:col-span-4">
                <label className="block text-xs text-zinc-400">Efecto de transición</label>
                <select
                  value={gallerySettings.transition}
                  onChange={(e) =>
                    setGallerySettings({
                      ...gallerySettings,
                      transition: e.target.value as GalleryTransition,
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-orange-500"
                >
                  <option value="slide">Deslizar infinito (Horizontal)</option>
                  <option value="fade">Desvanecer suave (Fade)</option>
                  <option value="zoom">Zoom cinematográfico</option>
                </select>
              </div>

              <div className="sm:col-span-3 space-y-2 pb-1">
                <div className="flex items-center gap-2.5">
                  <input
                    id="showOverlay"
                    type="checkbox"
                    checked={gallerySettings.showOverlay}
                    onChange={(e) =>
                      setGallerySettings({
                        ...gallerySettings,
                        showOverlay: e.target.checked,
                      })
                    }
                    className="h-4 w-4 accent-orange-500"
                  />
                  <label htmlFor="showOverlay" className="text-xs text-zinc-300 cursor-pointer">
                    Mostrar textos sobre la imagen
                  </label>
                </div>
                <div className="flex items-center gap-2.5">
                  <input
                    id="showLeaderboardSlide"
                    type="checkbox"
                    checked={gallerySettings.showLeaderboardSlide}
                    onChange={(e) =>
                      setGallerySettings({
                        ...gallerySettings,
                        showLeaderboardSlide: e.target.checked,
                      })
                    }
                    className="h-4 w-4 accent-orange-500"
                  />
                  <label
                    htmlFor="showLeaderboardSlide"
                    className="text-xs text-zinc-300 cursor-pointer"
                  >
                    Incluir tablas de retos en el slider
                  </label>
                </div>
              </div>

              <div className="sm:col-span-2">
                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-orange-500 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-zinc-950 transition hover:brightness-110"
                >
                  <Save className="h-3.5 w-3.5" />
                  Guardar
                </button>
              </div>
            </form>

            <div className="grid gap-8 lg:grid-cols-5">
              <form
                onSubmit={handleSaveGalleryItem}
                className="lg:col-span-2 space-y-4 rounded-3xl border border-white/10 bg-zinc-900/60 p-6 h-fit"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-2xl tracking-wide text-white">
                    {editingGalleryId ? (
                      <>
                        EDITAR <span className="text-amber-400">EVENTO</span>
                      </>
                    ) : (
                      <>
                        NUEVO <span className="text-orange-400">EVENTO</span>
                      </>
                    )}
                  </h2>
                  {editingGalleryId && (
                    <button
                      type="button"
                      onClick={resetGalleryForm}
                      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-zinc-400 hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" /> Cancelar
                    </button>
                  )}
                </div>

                <div>
                  <label className="block text-xs text-zinc-400">
                    Imagen o video horizontal (PC / TV) *
                  </label>
                  <label className="mt-1 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-orange-500/40 bg-zinc-950 px-4 py-3 text-xs text-zinc-300 hover:border-orange-400">
                    <Upload className="h-4 w-4 text-orange-400" />
                    {uploading ? "Subiendo..." : "Subir archivo horizontal (JPG, PNG, MP4)"}
                    <input
                      type="file"
                      accept="image/*,video/*"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const data = await uploadMedia(f);
                        if (data) {
                          setGUrl(data.url);
                          setGType(data.type);
                        }
                      }}
                    />
                  </label>
                  <input
                    required
                    value={gUrl}
                    onChange={(e) => setGUrl(e.target.value)}
                    placeholder="URL horizontal (/uploads/... o https://...)"
                    className="mt-2 w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2 text-sm text-white outline-none focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-xs text-zinc-400">
                    Imagen o video vertical para móvil (opcional)
                  </label>
                  <label className="mt-1 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 bg-zinc-950 px-4 py-3 text-xs text-zinc-400 hover:border-orange-400 hover:text-zinc-200">
                    <Upload className="h-4 w-4 text-orange-400" />
                    {uploading ? "Subiendo..." : "Subir archivo vertical 9:16 (opcional)"}
                    <input
                      type="file"
                      accept="image/*,video/*"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const data = await uploadMedia(f);
                        if (data) setGMobileUrl(data.url);
                      }}
                    />
                  </label>
                  <input
                    value={gMobileUrl}
                    onChange={(e) => setGMobileUrl(e.target.value)}
                    placeholder="URL vertical para celular (opcional)"
                    className="mt-2 w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2 text-sm text-white outline-none focus:border-orange-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-zinc-400">Tipo</label>
                    <select
                      value={gType}
                      onChange={(e) => setGType(e.target.value as "image" | "video")}
                      className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-orange-500"
                    >
                      <option value="image">Imagen</option>
                      <option value="video">Video</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400">Etiqueta (opcional)</label>
                    <input
                      value={gTag}
                      onChange={(e) => setGTag(e.target.value)}
                      placeholder="BEER FEST"
                      className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-orange-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-zinc-400">Título del evento *</label>
                  <input
                    required
                    value={gTitle}
                    onChange={(e) => setGTitle(e.target.value)}
                    placeholder="SUNSET PARTY"
                    className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-xs text-zinc-400">Descripción breve (opcional)</label>
                  <textarea
                    rows={2}
                    value={gSubtitle}
                    onChange={(e) => setGSubtitle(e.target.value)}
                    placeholder="Música en vivo y cerveza helada frente al mar."
                    className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-xs text-zinc-400">Fecha / Horario (opcional)</label>
                  <input
                    value={gDate}
                    onChange={(e) => setGDate(e.target.value)}
                    placeholder="Ej. SÁBADO · 6:00 PM"
                    className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-orange-500"
                  />
                </div>

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 py-3 text-sm font-bold uppercase tracking-wider text-zinc-950 transition hover:brightness-110"
                >
                  {editingGalleryId ? (
                    <>
                      <Save className="h-4 w-4" /> Guardar Cambios
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" /> Agregar a Galería
                    </>
                  )}
                </button>
              </form>

              <div className="lg:col-span-3 space-y-3">
                <p className="text-xs text-zinc-400">
                  Arrastra los eventos (o usa las flechas ↑ ↓) para cambiar el orden en el slider.
                </p>
                {gallery.map((item, idx) => (
                  <div
                    key={item.id}
                    draggable
                    onDragStart={() => setDraggedGalleryId(item.id)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => handleGalleryDrop(item.id)}
                    onDragEnd={() => setDraggedGalleryId(null)}
                    className={`flex items-center justify-between gap-3 rounded-2xl border p-4 transition cursor-grab active:cursor-grabbing ${
                      draggedGalleryId === item.id
                        ? "opacity-50 border-orange-400"
                        : editingGalleryId === item.id
                        ? "border-amber-400 bg-amber-500/10"
                        : "border-white/10 bg-zinc-900/50 hover:border-white/20"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <GripVertical className="h-5 w-5 shrink-0 text-zinc-500" />
                      <div className="h-16 w-24 shrink-0 overflow-hidden rounded-xl bg-zinc-950 flex items-center justify-center">
                        {item.type === "video" ? (
                          <Film className="h-6 w-6 text-orange-400" />
                        ) : (
                          <img
                            src={item.url}
                            alt={item.title}
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          {item.tag && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-orange-500/15 px-2 py-0.5 text-[10px] font-bold uppercase text-orange-300">
                              {item.type === "video" ? (
                                <Film className="h-3 w-3" />
                              ) : (
                                <ImageIcon className="h-3 w-3" />
                              )}
                              {item.tag}
                            </span>
                          )}
                          {item.mobileUrl && (
                            <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                              Móvil ✓
                            </span>
                          )}
                          {item.date && <span className="text-xs text-zinc-500">{item.date}</span>}
                        </div>
                        <div className="truncate font-semibold text-white mt-1">{item.title}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => moveGalleryItem(idx, -1)}
                        disabled={idx === 0}
                        aria-label="Subir"
                        className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-white/10 hover:text-white disabled:opacity-25"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveGalleryItem(idx, 1)}
                        disabled={idx === gallery.length - 1}
                        aria-label="Bajar"
                        className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-white/10 hover:text-white disabled:opacity-25"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => startEditGallery(item)}
                        aria-label="Editar evento"
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-xs font-semibold text-amber-300 transition hover:bg-amber-400/15"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteGallery(item.id)}
                        aria-label="Eliminar evento"
                        className="rounded-lg p-2 text-zinc-500 transition hover:bg-rose-500/15 hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: SOCIALS & LOCATION */}
        {tab === "socials" && (
          <div className="mt-8 space-y-8">
            {/* Marquee & Quick Info Strip */}
            <form
              onSubmit={handleSaveBanner}
              className="space-y-4 rounded-3xl border border-white/10 bg-zinc-900/60 p-6 sm:p-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl tracking-wide text-white">
                    FRANJA ANIMADA E <span className="text-amber-400">INFO RÁPIDA</span>
                  </h2>
                  <p className="text-xs text-zinc-400">
                    Aparece entre el Hero Video y la Galería de Eventos.
                  </p>
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold uppercase tracking-wider text-zinc-950 transition hover:brightness-110"
                >
                  <Save className="h-3.5 w-3.5" />
                  Guardar Franja
                </button>
              </div>

              <div>
                <label className="block text-xs text-zinc-400">
                  Texto del Marquee (franja en movimiento)
                </label>
                <input
                  value={banner.marqueeText}
                  onChange={(e) => setBanner({ ...banner, marqueeText: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs text-zinc-400">Dirección</label>
                  <input
                    value={banner.address}
                    onChange={(e) => setBanner({ ...banner, address: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400">Horario (soporta varias líneas)</label>
                  <textarea
                    rows={2}
                    value={banner.hours}
                    onChange={(e) => setBanner({ ...banner, hours: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2 text-sm text-white outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400">Teléfono / WhatsApp visible</label>
                  <input
                    value={banner.whatsappNumber}
                    onChange={(e) => setBanner({ ...banner, whatsappNumber: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400">Enlace de WhatsApp (URL)</label>
                  <input
                    value={banner.whatsappUrl}
                    onChange={(e) => setBanner({ ...banner, whatsappUrl: e.target.value })}
                    placeholder="https://wa.me/57..."
                    className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400"
                  />
                </div>
              </div>
            </form>

            <form
              onSubmit={handleSaveSocials}
              className="space-y-6 rounded-3xl border border-white/10 bg-zinc-900/60 p-6 sm:p-8"
            >
            <div>
              <h2 className="font-display text-3xl tracking-wide text-white">
                CONFIGURAR <span className="text-orange-400">REDES Y UBICACIÓN</span>
              </h2>
              <p className="mt-1 text-xs text-zinc-400">
                Añade, edita o quita las redes sociales que tengas disponibles.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs text-zinc-400">Ubicación (texto)</label>
                <input
                  value={socials.locationText}
                  onChange={(e) => setSocials({ ...socials, locationText: e.target.value })}
                  placeholder="Santa Marta, Colombia"
                  className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-orange-500"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400">Descripción de la sección</label>
                <input
                  value={socials.description}
                  onChange={(e) => setSocials({ ...socials, description: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-orange-500"
                />
              </div>
            </div>

            <div className="border-t border-white/10 pt-6 space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
                Redes activas ({socials.links.length})
              </h3>
              {socials.links.length === 0 && (
                <p className="text-sm text-zinc-500">
                  No hay redes configuradas. Añade una abajo.
                </p>
              )}
              {socials.links.map((link) => (
                <div
                  key={link.id}
                  className="grid gap-3 sm:grid-cols-12 items-center rounded-2xl border border-white/10 bg-zinc-950/70 p-3"
                >
                  <select
                    value={link.platform}
                    onChange={(e) =>
                      handleUpdateSocialLink(link.id, "platform", e.target.value)
                    }
                    className="sm:col-span-3 rounded-xl border border-white/10 bg-zinc-900 px-3 py-2 text-xs font-semibold text-white outline-none focus:border-orange-500"
                  >
                    <option value="instagram">Instagram</option>
                    <option value="facebook">Facebook</option>
                    <option value="google_maps">Google Maps</option>
                    <option value="whatsapp">WhatsApp</option>
                    <option value="tiktok">TikTok</option>
                    <option value="youtube">YouTube</option>
                    <option value="web">Otro enlace</option>
                  </select>
                  <input
                    value={link.label}
                    onChange={(e) => handleUpdateSocialLink(link.id, "label", e.target.value)}
                    placeholder="Texto visible"
                    className="sm:col-span-3 rounded-xl border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-white outline-none focus:border-orange-500"
                  />
                  <input
                    value={link.url}
                    onChange={(e) => handleUpdateSocialLink(link.id, "url", e.target.value)}
                    placeholder="https://..."
                    className="sm:col-span-4 rounded-xl border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-white outline-none focus:border-orange-500"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveSocialLink(link.id)}
                    className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-rose-400 transition hover:bg-rose-500/15"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Quitar
                  </button>
                </div>
              ))}
            </div>

            <div className="border-t border-white/10 pt-6 space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
                Añadir red social o enlace
              </h3>
              <div className="grid gap-3 sm:grid-cols-12">
                <select
                  value={newPlatform}
                  onChange={(e) => setNewPlatform(e.target.value as SocialPlatform)}
                  className="sm:col-span-3 rounded-xl border border-white/10 bg-zinc-950 px-3 py-2.5 text-sm text-white outline-none focus:border-orange-500"
                >
                  <option value="instagram">Instagram</option>
                  <option value="facebook">Facebook</option>
                  <option value="google_maps">Google Maps</option>
                  <option value="whatsapp">WhatsApp</option>
                  <option value="tiktok">TikTok</option>
                  <option value="youtube">YouTube</option>
                  <option value="web">Otro enlace</option>
                </select>
                <input
                  value={newSocialLabel}
                  onChange={(e) => setNewSocialLabel(e.target.value)}
                  placeholder="Texto (ej. @sunsetbar)"
                  className="sm:col-span-3 rounded-xl border border-white/10 bg-zinc-950 px-3 py-2.5 text-sm text-white outline-none focus:border-orange-500"
                />
                <input
                  value={newSocialUrl}
                  onChange={(e) => setNewSocialUrl(e.target.value)}
                  placeholder="https://..."
                  className="sm:col-span-4 rounded-xl border border-white/10 bg-zinc-950 px-3 py-2.5 text-sm text-white outline-none focus:border-orange-500"
                />
                <button
                  type="button"
                  onClick={handleAddSocialLink}
                  className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl border border-orange-500/40 bg-orange-500/15 px-3 py-2.5 text-xs font-bold uppercase tracking-wider text-orange-300 transition hover:bg-orange-500 hover:text-zinc-950"
                >
                  <Plus className="h-4 w-4" />
                  Añadir
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 px-6 py-3 text-sm font-bold uppercase tracking-wider text-zinc-950 transition hover:brightness-110"
            >
              <Save className="h-4 w-4" />
              Guardar Redes
            </button>
          </form>
          </div>
        )}

        {tab === "affiliates" && (
          <div className="mt-8">
            <AdminAffiliatesTab />
          </div>
        )}
      </main>
    </div>
  );
}
