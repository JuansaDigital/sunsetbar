"use client";

import { useEffect, useState, FormEvent, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  Award,
  Calendar,
  CheckCircle2,
  Download,
  Gift,
  LogOut,
  QrCode,
  Search,
  Sparkles,
  TrendingUp,
  UserPlus,
  Wallet,
} from "lucide-react";
import QRCode from "qrcode";
import { Navbar } from "@/components/Navbar";
import {
  formatCop,
  formatWhatsappDisplay,
  MEMBER_LEVELS,
  type MemberLevelDefinition,
  type MemberSummary,
} from "@/lib/loyalty";

function formatShortDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("es-CO", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

function AfiliadosContent() {
  const searchParams = useSearchParams();
  const [authMode, setAuthMode] = useState<"lookup" | "register">("lookup");
  const [whatsappInput, setWhatsappInput] = useState("");
  const [regName, setRegName] = useState("");
  const [regWhatsapp, setRegWhatsapp] = useState("");
  const [regNickname, setRegNickname] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [title, setTitle] = useState("CLUB DE AFILIADOS SUNSET");
  const [subtitle, setSubtitle] = useState(
    "Consulta tus visitas, consumos acumulados y premios disponibles en Sunset Bar."
  );
  const [levels, setLevels] = useState<MemberLevelDefinition[]>(MEMBER_LEVELS);
  const [member, setMember] = useState<MemberSummary | null>(null);
  const [memberQrUrl, setMemberQrUrl] = useState<string>("");
  const [clubQrUrl, setClubQrUrl] = useState<string>("");
  const [showClubQr, setShowClubQr] = useState(false);

  useEffect(() => {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "https://sunsetbar.cloud";
    QRCode.toDataURL(`${origin}/afiliados`, {
      width: 280,
      margin: 2,
      color: { dark: "#09090b", light: "#ffffff" },
    })
      .then(setClubQrUrl)
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!member) {
      setMemberQrUrl("");
      return;
    }
    const origin =
      typeof window !== "undefined" ? window.location.origin : "https://sunsetbar.cloud";
    const personalUrl = `${origin}/afiliados?wa=${member.whatsapp}`;
    QRCode.toDataURL(personalUrl, {
      width: 280,
      margin: 2,
      color: { dark: "#09090b", light: "#ffffff" },
    })
      .then(setMemberQrUrl)
      .catch(() => {});
  }, [member]);

  useEffect(() => {
    fetch("/api/loyalty/settings")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return;
        if (data.title) setTitle(data.title);
        if (data.subtitle) setSubtitle(data.subtitle);
        if (Array.isArray(data.levels) && data.levels.length > 0) {
          setLevels(data.levels);
        }
      })
      .catch(() => {});
  }, []);

  async function lookupMember(phone: string) {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/loyalty/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ whatsapp: phone }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "No se pudo consultar tu cuenta");
        setMember(null);
      } else {
        setMember(data.member);
        if (data.settings?.title) setTitle(data.settings.title);
        if (data.settings?.subtitle) setSubtitle(data.settings.subtitle);
        if (Array.isArray(data.settings?.levels) && data.settings.levels.length > 0) {
          setLevels(data.settings.levels);
        }
        try {
          localStorage.setItem("sunset_affiliate_wa", phone);
        } catch {}
      }
    } catch {
      setError("Error de conexión. Intenta nuevamente.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const waParam = searchParams.get("wa");
    const modoParam = searchParams.get("modo");
    if (waParam) {
      setWhatsappInput(waParam);
      void lookupMember(waParam);
      return;
    }
    if (modoParam === "registro") {
      setAuthMode("register");
      return;
    }
    try {
      const saved = localStorage.getItem("sunset_affiliate_wa");
      if (saved) {
        setWhatsappInput(saved);
        void lookupMember(saved);
      }
    } catch {}
  }, [searchParams]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!whatsappInput.trim()) return;
    void lookupMember(whatsappInput.trim());
  }

  async function handleRegister(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/loyalty/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: regName,
          whatsapp: regWhatsapp,
          nickname: regNickname,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "No se pudo completar el registro");
        return;
      }
      setMember(data.member);
      if (data.settings?.title) setTitle(data.settings.title);
      if (data.settings?.subtitle) setSubtitle(data.settings.subtitle);
      if (Array.isArray(data.settings?.levels) && data.settings.levels.length > 0) {
        setLevels(data.settings.levels);
      }
      try {
        localStorage.setItem("sunset_affiliate_wa", data.member.whatsapp);
      } catch {}
    } catch {
      setError("Error de conexión. Intenta nuevamente.");
    } finally {
      setLoading(false);
    }
  }

  function handleSwitchAccount() {
    setMember(null);
    setWhatsappInput("");
    setError("");
    try {
      localStorage.removeItem("sunset_affiliate_wa");
    } catch {}
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <Navbar homeLinks />

      <main className="mx-auto max-w-4xl px-4 sm:px-6 pt-24 pb-20">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/10 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.25em] text-orange-300 mb-4">
            <Sparkles className="h-3.5 w-3.5" />
            Portal de Afiliados
          </div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight bg-gradient-to-r from-amber-200 via-orange-400 to-rose-500 bg-clip-text text-transparent">
            {title}
          </h1>
          <p className="mt-3 text-sm sm:text-base text-zinc-400 max-w-xl mx-auto">
            {subtitle}
          </p>
        </div>

        {/* Lookup / Register Card */}
        {!member && (
          <div className="mx-auto max-w-md rounded-3xl border border-white/10 bg-zinc-900/70 p-6 sm:p-8 shadow-2xl backdrop-blur">
            {/* Mode Tabs */}
            <div className="grid grid-cols-2 gap-2 rounded-2xl bg-zinc-950/80 p-1.5 mb-6 border border-white/10">
              <button
                type="button"
                onClick={() => {
                  setAuthMode("lookup");
                  setError("");
                }}
                className={`rounded-xl py-2.5 text-xs font-bold uppercase tracking-wider transition ${
                  authMode === "lookup"
                    ? "bg-orange-500 text-zinc-950"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                Ya soy afiliado
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode("register");
                  setError("");
                }}
                className={`rounded-xl py-2.5 text-xs font-bold uppercase tracking-wider transition ${
                  authMode === "register"
                    ? "bg-orange-500 text-zinc-950"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                Registrarme gratis
              </button>
            </div>

            {authMode === "lookup" ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-widest text-zinc-400 mb-2">
                    Tu número de WhatsApp
                  </label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    value={whatsappInput}
                    onChange={(e) => setWhatsappInput(e.target.value)}
                    placeholder="Ej. 300 123 4567"
                    className="w-full rounded-2xl border border-white/15 bg-zinc-950/90 px-4 py-3.5 text-base text-white placeholder:text-zinc-500 focus:border-orange-400 focus:outline-none"
                    required
                  />
                </div>

                {error && (
                  <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-300">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 px-5 py-3.5 text-sm font-bold uppercase tracking-wider text-zinc-950 transition hover:brightness-110 disabled:opacity-60"
                >
                  <Search className="h-4 w-4" />
                  {loading ? "Consultando..." : "Ver mis visitas y premios"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-widest text-zinc-400 mb-1.5">
                    Tu nombre completo *
                  </label>
                  <input
                    type="text"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Ej. Carlos Mendoza"
                    className="w-full rounded-2xl border border-white/15 bg-zinc-950/90 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-orange-400 focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-widest text-zinc-400 mb-1.5">
                    Tu WhatsApp *
                  </label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    value={regWhatsapp}
                    onChange={(e) => setRegWhatsapp(e.target.value)}
                    placeholder="Ej. 300 123 4567"
                    className="w-full rounded-2xl border border-white/15 bg-zinc-950/90 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-orange-400 focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-widest text-zinc-400 mb-1.5">
                    Apodo (opcional)
                  </label>
                  <input
                    type="text"
                    value={regNickname}
                    onChange={(e) => setRegNickname(e.target.value)}
                    placeholder="Ej. Carlitos"
                    className="w-full rounded-2xl border border-white/15 bg-zinc-950/90 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-orange-400 focus:outline-none"
                  />
                </div>

                {error && (
                  <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-300">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 px-5 py-3.5 text-sm font-bold uppercase tracking-wider text-zinc-950 transition hover:brightness-110 disabled:opacity-60"
                >
                  <UserPlus className="h-4 w-4" />
                  {loading ? "Registrando..." : "Crear mi tarjeta de afiliado"}
                </button>
              </form>
            )}

            {/* Club QR toggle */}
            <div className="mt-5 pt-4 border-t border-white/10 text-center">
              <button
                type="button"
                onClick={() => setShowClubQr((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-orange-300 hover:text-orange-200 transition"
              >
                <QrCode className="h-4 w-4" />
                {showClubQr ? "Ocultar QR del Club" : "Ver QR del Club para escanear"}
              </button>

              {showClubQr && clubQrUrl && (
                <div className="mt-4 flex flex-col items-center gap-3 rounded-2xl border border-white/10 bg-zinc-950/80 p-4">
                  <img
                    src={clubQrUrl}
                    alt="Código QR Club de Afiliados Sunset Bar"
                    className="h-44 w-44 rounded-xl bg-white p-2"
                  />
                  <p className="text-[11px] text-zinc-400">
                    Escanea este QR para entrar o registrarte en el Club Sunset.
                  </p>
                  <a
                    href={clubQrUrl}
                    download="qr-club-sunsetbar.png"
                    className="inline-flex items-center gap-1.5 rounded-full border border-orange-500/40 bg-orange-500/10 px-3.5 py-1.5 text-xs font-semibold text-orange-300 hover:bg-orange-500/20"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Descargar QR del Club
                  </a>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Member Dashboard */}
        {member && (
          <div className="space-y-6">
            {/* Profile & KPIs */}
            <div className="rounded-3xl border border-orange-500/25 bg-gradient-to-br from-zinc-900 via-zinc-900 to-orange-950/30 p-6 sm:p-8 shadow-2xl">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${member.level.color}`}
                  >
                    <Award className="h-3.5 w-3.5" />
                    Nivel {member.level.name}
                  </span>
                  <h2 className="mt-3 text-2xl sm:text-3xl font-black text-white">
                    {member.name}
                    {member.nickname && (
                      <span className="ml-2 text-base font-medium text-orange-300">
                        “{member.nickname}”
                      </span>
                    )}
                  </h2>
                  <p className="text-xs text-zinc-400 mt-1">
                    {formatWhatsappDisplay(member.whatsapp)}
                  </p>
                  {member.nextLevel ? (
                    <p className="mt-2 text-xs text-amber-300/90">
                      Próximo nivel: <strong>{member.nextLevel.name}</strong> — te faltan{" "}
                      <strong>{member.nextLevel.visitsRemaining} visita(s)</strong> o{" "}
                      <strong>{formatCop(member.nextLevel.spendRemaining)}</strong> en consumos.
                    </p>
                  ) : (
                    <p className="mt-2 text-xs text-rose-300 font-semibold">
                      ¡Alcanzaste el nivel máximo del Club Sunset!
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleSwitchAccount}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-zinc-950/60 px-3.5 py-1.5 text-xs font-semibold text-zinc-300 hover:border-orange-400 hover:text-orange-300 transition"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Cambiar número
                </button>
              </div>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-2xl border border-white/10 bg-zinc-950/60 p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    <TrendingUp className="h-4 w-4 text-orange-400" />
                    Visitas
                  </div>
                  <div className="mt-2 text-3xl font-black text-white">
                    {member.visitCount}
                  </div>
                </div>

                <div className="rounded-2xl border border-white/10 bg-zinc-950/60 p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    <Wallet className="h-4 w-4 text-amber-400" />
                    Consumo acumulado
                  </div>
                  <div className="mt-2 text-2xl sm:text-3xl font-black text-amber-300">
                    {formatCop(member.totalSpent)}
                  </div>
                </div>

                <div className="rounded-2xl border border-white/10 bg-zinc-950/60 p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    <Gift className="h-4 w-4 text-emerald-400" />
                    Premios disponibles
                  </div>
                  <div className="mt-2 text-3xl font-black text-emerald-400">
                    {member.availableRewardsCount}
                  </div>
                </div>
              </div>

              {/* Personal QR Card */}
              {memberQrUrl && (
                <div className="mt-6 flex flex-col sm:flex-row items-center gap-5 rounded-2xl border border-white/10 bg-zinc-950/70 p-4">
                  <img
                    src={memberQrUrl}
                    alt={`Código QR de ${member.name}`}
                    className="h-36 w-36 shrink-0 rounded-xl bg-white p-2"
                  />
                  <div className="text-center sm:text-left">
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-300 flex items-center justify-center sm:justify-start gap-1.5">
                      <QrCode className="h-4 w-4" />
                      Tu Tarjeta QR Personal
                    </p>
                    <p className="mt-1.5 text-xs text-zinc-400 max-w-md">
                      Guarda o muestra este código QR en la barra de Sunset Bar para abrir tu
                      perfil al instante y registrar tus visitas o reclamar tus premios.
                    </p>
                    <a
                      href={memberQrUrl}
                      download={`qr-sunsetbar-${member.whatsapp}.png`}
                      className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-orange-500/40 bg-orange-500/10 px-4 py-1.5 text-xs font-semibold text-orange-300 hover:bg-orange-500/20 transition"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Descargar mi QR
                    </a>
                  </div>
                </div>
              )}
            </div>

            {/* Rewards Progress */}
            <section className="rounded-3xl border border-white/10 bg-zinc-900/60 p-6">
              <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-orange-300 mb-4 flex items-center gap-2">
                <Gift className="h-4 w-4" />
                Tus Premios y Progreso
              </h3>

              {member.rewardsStatus.length === 0 ? (
                <p className="text-sm text-zinc-400">
                  Aún no hay premios configurados. ¡Sigue acumulando visitas!
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {member.rewardsStatus.map((item) => (
                    <div
                      key={item.rule.id}
                      className={`rounded-2xl border p-4 transition ${
                        item.availableToRedeem > 0
                          ? "border-emerald-500/40 bg-emerald-500/10"
                          : "border-white/10 bg-zinc-950/60"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h4 className="font-bold text-white">{item.rule.title}</h4>
                          {item.rule.description && (
                            <p className="text-xs text-zinc-400 mt-0.5">
                              {item.rule.description}
                            </p>
                          )}
                        </div>
                        {item.availableToRedeem > 0 && (
                          <span className="shrink-0 rounded-full bg-emerald-400 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-zinc-950">
                            ¡Disponible ({item.availableToRedeem})!
                          </span>
                        )}
                      </div>

                      <div className="mt-4">
                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-800">
                          <div
                            className={`h-full rounded-full transition-all ${
                              item.availableToRedeem > 0
                                ? "bg-emerald-400"
                                : "bg-gradient-to-r from-amber-400 to-orange-500"
                            }`}
                            style={{ width: `${item.progressPercent}%` }}
                          />
                        </div>
                        <div className="mt-2 flex items-center justify-between text-xs text-zinc-400">
                          <span>
                            {item.alreadyClaimedOnce
                              ? "✓ Ya reclamado en este ciclo"
                              : item.availableToRedeem > 0
                              ? "Muéstralo en barra para reclamarlo"
                              : item.rule.type === "visits"
                              ? `Te faltan ${item.remainingForNext} visita(s)`
                              : `Te faltan ${formatCop(item.remainingForNext)}`}
                          </span>
                          <span className="font-semibold text-zinc-300">
                            {item.progressPercent}%
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Visits & Redemptions History */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <section className="rounded-3xl border border-white/10 bg-zinc-900/60 p-6">
                <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-zinc-300 mb-4 flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-orange-400" />
                  Historial de Visitas ({member.visits.length})
                </h3>
                {member.visits.length === 0 ? (
                  <p className="text-xs text-zinc-500">
                    Todavía no tienes consumos registrados.
                  </p>
                ) : (
                  <ul className="space-y-3 max-h-80 overflow-y-auto pr-1">
                    {member.visits.map((v) => (
                      <li
                        key={v.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-white/5 bg-zinc-950/60 px-3.5 py-2.5"
                      >
                        <div>
                          <p className="text-xs font-semibold text-zinc-200">
                            {v.note || "Consumo en Sunset Bar"}
                          </p>
                          <p className="text-[11px] text-zinc-500">
                            {formatShortDate(v.date)}
                          </p>
                        </div>
                        <span className="text-sm font-bold text-amber-300">
                          {formatCop(v.amount)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="rounded-3xl border border-white/10 bg-zinc-900/60 p-6">
                <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-zinc-300 mb-4 flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  Premios Canjeados ({member.redemptions.length})
                </h3>
                {member.redemptions.length === 0 ? (
                  <p className="text-xs text-zinc-500">
                    Aún no has canjeado premios.
                  </p>
                ) : (
                  <ul className="space-y-3 max-h-80 overflow-y-auto pr-1">
                    {member.redemptions.map((r) => (
                      <li
                        key={r.id}
                        className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-3.5 py-2.5"
                      >
                        <p className="text-xs font-bold text-emerald-300">
                          {r.rewardTitle}
                        </p>
                        <p className="text-[11px] text-zinc-400 mt-0.5">
                          {formatShortDate(r.date)}
                          {r.note ? ` · ${r.note}` : ""}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          </div>
        )}

        {/* Levels Guide (Always visible on frontend) */}
        <section className="mt-10 rounded-3xl border border-white/10 bg-zinc-900/60 p-6">
          <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-orange-300 mb-4 flex items-center gap-2">
            <Award className="h-4 w-4" />
            Niveles del Club Sunset
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {levels.map((lvl) => {
              const isCurrent = member?.level.id === lvl.id;
              return (
                <div
                  key={lvl.id}
                  className={`rounded-2xl border p-4 transition ${
                    isCurrent
                      ? "border-orange-400 bg-orange-500/10 ring-1 ring-orange-400/40"
                      : "border-white/10 bg-zinc-950/60"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${lvl.color}`}
                    >
                      {lvl.name}
                    </span>
                    {isCurrent && (
                      <span className="text-[10px] font-bold uppercase text-orange-300">
                        Tu nivel
                      </span>
                    )}
                  </div>
                  <p className="mt-3 text-xs text-zinc-300 font-semibold">
                    {lvl.minVisits === 0
                      ? "Desde tu registro"
                      : `${lvl.minVisits}+ visitas o ${formatCop(lvl.minSpend)}`}
                  </p>
                  <p className="mt-1 text-[11px] text-zinc-400">{lvl.description}</p>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}

export default function AfiliadosPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-zinc-950 text-zinc-400 flex items-center justify-center text-sm">
          Cargando portal de afiliados...
        </div>
      }
    >
      <AfiliadosContent />
    </Suspense>
  );
}
