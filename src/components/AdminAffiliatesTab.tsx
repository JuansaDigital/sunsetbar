"use client";

import { useEffect, useState, FormEvent } from "react";
import {
  Award,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Gift,
  MessageCircle,
  Plus,
  RotateCcw,
  Save,
  Search,
  Settings,
  Square,
  Trash2,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react";
import type { LoyaltySettings, MemberLevelDefinition, RewardRule } from "@/lib/db";
import {
  formatCop,
  formatWhatsappDisplay,
  MEMBER_LEVELS,
  type MemberSummary,
} from "@/lib/loyalty";

const LEVEL_COLOR_OPTIONS = [
  { label: "Naranja (Bronce)", value: "text-orange-300 border-orange-500/40 bg-orange-500/10" },
  { label: "Plata", value: "text-zinc-200 border-zinc-400/40 bg-zinc-400/10" },
  { label: "Dorado (Oro VIP)", value: "text-amber-300 border-amber-400/40 bg-amber-400/10" },
  { label: "Rosa (Legend)", value: "text-rose-400 border-rose-500/40 bg-rose-500/10" },
  { label: "Esmeralda", value: "text-emerald-300 border-emerald-500/40 bg-emerald-500/10" },
  { label: "Violeta", value: "text-violet-300 border-violet-500/40 bg-violet-500/10" },
];

function formatShortDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("es-CO", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

export function AdminAffiliatesTab() {
  const [members, setMembers] = useState<MemberSummary[]>([]);
  const [settings, setSettings] = useState<LoyaltySettings>({
    enabled: true,
    title: "CLUB DE AFILIADOS SUNSET",
    subtitle: "",
    rewards: [],
    levels: MEMBER_LEVELS,
  });
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  // Search & UI state
  const [search, setSearch] = useState("");
  const [levelFilter, setLevelFilter] = useState<string>("all");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [resettingStats, setResettingStats] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);

  // New member form
  const [newName, setNewName] = useState("");
  const [newWhatsapp, setNewWhatsapp] = useState("");
  const [newNickname, setNewNickname] = useState("");
  const [creatingMember, setCreatingMember] = useState(false);

  // Quick visit form per expanded member
  const [visitAmount, setVisitAmount] = useState("");
  const [visitNote, setVisitNote] = useState("");
  const [savingVisit, setSavingVisit] = useState(false);

  // Settings save state
  const [savingSettings, setSavingSettings] = useState(false);

  function notify(type: "ok" | "err", text: string) {
    setFeedback({ type, text });
    setTimeout(() => {
      setFeedback((prev) => (prev?.text === text ? null : prev));
    }, 4000);
  }

  async function loadAll() {
    setLoading(true);
    try {
      const [mRes, sRes] = await Promise.all([
        fetch("/api/members"),
        fetch("/api/loyalty/settings"),
      ]);
      if (mRes.ok) {
        setMembers(await mRes.json());
      }
      if (sRes.ok) {
        setSettings(await sRes.json());
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadAll();
  }, []);

  async function handleCreateMember(e: FormEvent) {
    e.preventDefault();
    setCreatingMember(true);
    try {
      const res = await fetch("/api/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newName,
          whatsapp: newWhatsapp,
          nickname: newNickname,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify("err", data.error || "No se pudo registrar");
        return;
      }
      setMembers((prev) => [data, ...prev]);
      setNewName("");
      setNewWhatsapp("");
      setNewNickname("");
      setExpandedId(data.id);
      notify("ok", `Afiliado "${data.name}" registrado`);
    } finally {
      setCreatingMember(false);
    }
  }

  async function handleAddVisit(memberId: string, e: FormEvent) {
    e.preventDefault();
    setSavingVisit(true);
    try {
      const res = await fetch(`/api/members/${memberId}/visits`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: Number(visitAmount),
          note: visitNote,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify("err", data.error || "No se pudo registrar el consumo");
        return;
      }
      setMembers((prev) => prev.map((m) => (m.id === memberId ? data : m)));
      setVisitAmount("");
      setVisitNote("");
      notify("ok", "Visita y consumo registrados");
    } finally {
      setSavingVisit(false);
    }
  }

  async function handleDeleteVisit(memberId: string, visitId: string) {
    if (!confirm("¿Eliminar este registro de consumo?")) return;
    const res = await fetch(`/api/members/${memberId}/visits?visitId=${visitId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      const updated = await res.json();
      setMembers((prev) => prev.map((m) => (m.id === memberId ? updated : m)));
      notify("ok", "Consumo eliminado");
    }
  }

  async function handleRedeem(memberId: string, rewardId: string, rewardTitle: string) {
    const note = prompt(
      `Marcar "${rewardTitle}" como RECIBIDO.\nNota opcional (ej. entregado en barra):`,
      ""
    );
    if (note === null) return;
    const res = await fetch(`/api/members/${memberId}/redeem`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rewardId, note: note.trim() || undefined }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify("err", data.error || "No se pudo marcar el premio como recibido");
      return;
    }
    setMembers((prev) => prev.map((m) => (m.id === memberId ? data : m)));
    notify("ok", `Premio "${rewardTitle}" marcado como recibido`);
  }

  async function handleDeleteRedemption(memberId: string, redemptionId: string) {
    if (!confirm("¿Deshacer este registro de premio recibido?")) return;
    const res = await fetch(
      `/api/members/${memberId}/redeem?redemptionId=${redemptionId}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      const updated = await res.json();
      setMembers((prev) => prev.map((m) => (m.id === memberId ? updated : m)));
      notify("ok", "Registro de premio recibido eliminado");
    }
  }

  async function handleDeleteMember(member: MemberSummary) {
    if (!confirm(`¿Eliminar a ${member.name} y todo su historial?`)) return;
    const res = await fetch(`/api/members/${member.id}`, { method: "DELETE" });
    if (res.ok) {
      setMembers((prev) => prev.filter((m) => m.id !== member.id));
      setSelectedIds((prev) => prev.filter((id) => id !== member.id));
      if (expandedId === member.id) setExpandedId(null);
      notify("ok", "Afiliado eliminado");
    }
  }

  function toggleSelectMember(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function toggleSelectAllFiltered() {
    const visibleIds = filteredMembers.map((m) => m.id);
    const allSelected =
      visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
    }
  }

  async function handleResetStats(ids: string[], label?: string) {
    if (ids.length === 0) return;
    const msg = label
      ? `¿Restablecer visitas, consumos y premios canjeados de ${label}?\nSus datos (nombre y WhatsApp) se conservarán.`
      : `¿Restablecer visitas, consumos y premios canjeados de ${ids.length} afiliado(s) seleccionado(s)?\nSus datos (nombre y WhatsApp) se conservarán.`;
    if (!confirm(msg)) return;

    setResettingStats(true);
    try {
      const res = await fetch("/api/members/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ memberIds: ids }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify("err", data.error || "No se pudieron restablecer las estadísticas");
        return;
      }
      if (Array.isArray(data.members)) {
        setMembers(data.members);
      }
      setSelectedIds((prev) => prev.filter((id) => !ids.includes(id)));
      notify(
        "ok",
        `Estadísticas restablecidas para ${data.resetCount} afiliado(s)`
      );
    } finally {
      setResettingStats(false);
    }
  }

  async function handleSaveSettings(e: FormEvent) {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await fetch("/api/loyalty/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      if (!res.ok) {
        notify("err", "No se pudo guardar la configuración");
        return;
      }
      const updated = await res.json();
      setSettings(updated);
      await loadAll();
      notify("ok", "Reglas de premios actualizadas");
    } finally {
      setSavingSettings(false);
    }
  }

  function addRewardRule() {
    const newRule: RewardRule = {
      id: `rw-${Date.now()}`,
      title: "Nuevo Premio",
      description: "",
      type: "visits",
      threshold: 5,
      active: true,
      repeatable: true,
    };
    setSettings((prev) => ({ ...prev, rewards: [...prev.rewards, newRule] }));
  }

  function updateRewardRule(index: number, patch: Partial<RewardRule>) {
    setSettings((prev) => ({
      ...prev,
      rewards: prev.rewards.map((r, i) => (i === index ? { ...r, ...patch } : r)),
    }));
  }

  function removeRewardRule(index: number) {
    setSettings((prev) => ({
      ...prev,
      rewards: prev.rewards.filter((_, i) => i !== index),
    }));
  }

  function addLevel() {
    const newLevel: MemberLevelDefinition = {
      id: `lvl-${Date.now()}`,
      name: "Nuevo Nivel",
      minVisits: 10,
      minSpend: 500000,
      description: "",
      color: LEVEL_COLOR_OPTIONS[0].value,
    };
    setSettings((prev) => ({ ...prev, levels: [...prev.levels, newLevel] }));
  }

  function updateLevel(index: number, patch: Partial<MemberLevelDefinition>) {
    setSettings((prev) => ({
      ...prev,
      levels: prev.levels.map((l, i) => (i === index ? { ...l, ...patch } : l)),
    }));
  }

  function removeLevel(index: number) {
    if (settings.levels.length <= 1) return;
    setSettings((prev) => ({
      ...prev,
      levels: prev.levels.filter((_, i) => i !== index),
    }));
  }

  function buildWhatsappLink(member: MemberSummary): string {
    const portalUrl = `https://sunsetbar.cloud/afiliados?wa=${member.whatsapp}`;
    const prizeLine =
      member.availableRewardsCount > 0
        ? `🎉 ¡Tienes ${member.availableRewardsCount} premio(s) disponible(s) para reclamar en barra!`
        : "¡Sigue acumulando visitas para desbloquear premios!";
    const msg = `¡Hola ${member.name}! 🌅 Gracias por visitar Sunset Bar.\n\nLlevas *${member.visitCount} visita(s)* y *${formatCop(member.totalSpent)}* acumulados (Nivel ${member.level.name}).\n${prizeLine}\n\nConsulta tu tarjeta aquí:\n${portalUrl}`;
    return `https://wa.me/${member.whatsapp}?text=${encodeURIComponent(msg)}`;
  }

  const filteredMembers = members.filter((m) => {
    if (levelFilter !== "all" && m.level.id !== levelFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      m.name.toLowerCase().includes(q) ||
      (m.nickname ?? "").toLowerCase().includes(q) ||
      m.whatsapp.includes(q.replace(/\D/g, "") || q)
    );
  });

  const totalVisits = members.reduce((s, m) => s + m.visitCount, 0);
  const totalRevenue = members.reduce((s, m) => s + m.totalSpent, 0);
  const totalAvailableRewards = members.reduce((s, m) => s + m.availableRewardsCount, 0);

  return (
    <div className="space-y-6">
      {feedback && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs font-semibold ${
            feedback.type === "ok"
              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
              : "border-rose-500/40 bg-rose-500/10 text-rose-300"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Header & KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-white/10 bg-zinc-900/70 p-4">
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-zinc-400">
            <Users className="h-3.5 w-3.5 text-orange-400" />
            Afiliados
          </div>
          <p className="mt-1 text-2xl font-black text-white">{members.length}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-zinc-900/70 p-4">
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-zinc-400">
            <Award className="h-3.5 w-3.5 text-amber-400" />
            Visitas totales
          </div>
          <p className="mt-1 text-2xl font-black text-white">{totalVisits}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-zinc-900/70 p-4">
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-zinc-400">
            <Wallet className="h-3.5 w-3.5 text-emerald-400" />
            Consumo total
          </div>
          <p className="mt-1 text-xl font-black text-amber-300">
            {formatCop(totalRevenue)}
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-zinc-900/70 p-4">
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-zinc-400">
            <Gift className="h-3.5 w-3.5 text-rose-400" />
            Premios por canjear
          </div>
          <p className="mt-1 text-2xl font-black text-emerald-400">
            {totalAvailableRewards}
          </p>
        </div>
      </div>

      {/* Levels Breakdown & Quick Filter (Backend info) */}
      <div className="rounded-2xl border border-white/10 bg-zinc-900/60 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-orange-300 flex items-center gap-2">
            <Award className="h-3.5 w-3.5" />
            Niveles del Club y Distribución (clic para filtrar)
          </p>
          {levelFilter !== "all" && (
            <button
              type="button"
              onClick={() => setLevelFilter("all")}
              className="rounded-full border border-orange-500/40 bg-orange-500/10 px-3 py-1 text-[11px] font-semibold text-orange-300 hover:bg-orange-500/20 transition"
            >
              Mostrar todos ({members.length})
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {(settings.levels?.length ? settings.levels : MEMBER_LEVELS).map((lvl) => {
            const count = members.filter((m) => m.level.id === lvl.id).length;
            const isSelected = levelFilter === lvl.id;
            return (
              <button
                key={lvl.id}
                type="button"
                onClick={() => setLevelFilter(isSelected ? "all" : lvl.id)}
                className={`text-left rounded-xl border p-3 flex flex-col justify-between transition ${
                  isSelected
                    ? "border-orange-400 bg-orange-500/15 ring-1 ring-orange-400/40"
                    : "border-white/10 bg-zinc-950/60 hover:border-white/25"
                }`}
              >
                <div className="flex items-center justify-between gap-2 w-full">
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${lvl.color}`}
                  >
                    {lvl.name}
                  </span>
                  <span className="text-sm font-black text-white">{count}</span>
                </div>
                <p className="mt-2 text-[11px] text-zinc-400">
                  {lvl.minVisits === 0
                    ? "Desde el registro"
                    : `${lvl.minVisits}+ visitas o ${formatCop(lvl.minSpend)}`}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Actions bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <a
          href="/afiliados"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-xl border border-orange-500/30 bg-orange-500/10 px-3.5 py-2 text-xs font-semibold text-orange-300 hover:bg-orange-500/20 transition"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          Abrir portal público (/afiliados)
        </a>

        <button
          type="button"
          onClick={() => setShowSettings((v) => !v)}
          className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-zinc-200 hover:border-orange-400 transition"
        >
          <Settings className="h-3.5 w-3.5" />
          {showSettings ? "Ocultar configuración" : "Configurar premios y niveles"}
        </button>
      </div>

      {/* Rewards Settings Panel */}
      {showSettings && (
        <form
          onSubmit={handleSaveSettings}
          className="rounded-2xl border border-orange-500/30 bg-zinc-900/80 p-5 space-y-4"
        >
          <h3 className="text-sm font-bold uppercase tracking-wider text-orange-300">
            Configuración del Club y Premios
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-zinc-400 mb-1">
                Título del Portal
              </label>
              <input
                type="text"
                value={settings.title}
                onChange={(e) => setSettings({ ...settings, title: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-zinc-950 px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-zinc-400 mb-1">
                Subtítulo
              </label>
              <input
                type="text"
                value={settings.subtitle}
                onChange={(e) => setSettings({ ...settings, subtitle: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-zinc-950 px-3 py-2 text-sm text-white"
              />
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-300">
                Reglas de Premios ({settings.rewards.length})
              </span>
              <button
                type="button"
                onClick={addRewardRule}
                className="inline-flex items-center gap-1 rounded-lg bg-zinc-800 px-2.5 py-1.5 text-xs font-semibold text-orange-300 hover:bg-zinc-700"
              >
                <Plus className="h-3.5 w-3.5" />
                Agregar premio
              </button>
            </div>

            {settings.rewards.map((rule, idx) => (
              <div
                key={rule.id}
                className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center rounded-xl border border-white/10 bg-zinc-950/70 p-3"
              >
                <input
                  type="text"
                  value={rule.title}
                  onChange={(e) => updateRewardRule(idx, { title: e.target.value })}
                  placeholder="Nombre del premio"
                  className="md:col-span-3 rounded-lg border border-white/10 bg-zinc-900 px-2.5 py-1.5 text-xs text-white"
                />
                <input
                  type="text"
                  value={rule.description}
                  onChange={(e) => updateRewardRule(idx, { description: e.target.value })}
                  placeholder="Descripción breve"
                  className="md:col-span-3 rounded-lg border border-white/10 bg-zinc-900 px-2.5 py-1.5 text-xs text-white"
                />
                <select
                  value={rule.type}
                  onChange={(e) =>
                    updateRewardRule(idx, {
                      type: e.target.value === "spend" ? "spend" : "visits",
                    })
                  }
                  className="md:col-span-2 rounded-lg border border-white/10 bg-zinc-900 px-2 py-1.5 text-xs text-white"
                >
                  <option value="visits">Por Visitas</option>
                  <option value="spend">Por Consumo ($)</option>
                </select>
                <input
                  type="number"
                  min={1}
                  value={rule.threshold}
                  onChange={(e) =>
                    updateRewardRule(idx, { threshold: Number(e.target.value) || 1 })
                  }
                  placeholder="Meta"
                  className="md:col-span-1 rounded-lg border border-white/10 bg-zinc-900 px-2.5 py-1.5 text-xs text-white"
                />
                <label className="md:col-span-2 inline-flex items-center gap-1.5 text-[11px] text-zinc-300 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rule.repeatable !== false}
                    onChange={(e) =>
                      updateRewardRule(idx, { repeatable: e.target.checked })
                    }
                    className="h-3.5 w-3.5 accent-orange-500 rounded"
                  />
                  <span>{rule.repeatable !== false ? "Repetible" : "1 vez/ciclo"}</span>
                </label>
                <div className="md:col-span-1 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => removeRewardRule(idx)}
                    className="text-rose-400 hover:text-rose-300 p-1"
                    title="Eliminar regla"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Editable Levels Section */}
          <div className="space-y-3 pt-2 border-t border-white/10">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-300">
                Niveles del Club ({settings.levels.length})
              </span>
              <button
                type="button"
                onClick={addLevel}
                className="inline-flex items-center gap-1 rounded-lg bg-zinc-800 px-2.5 py-1.5 text-xs font-semibold text-orange-300 hover:bg-zinc-700"
              >
                <Plus className="h-3.5 w-3.5" />
                Agregar nivel
              </button>
            </div>

            {settings.levels.map((lvl, idx) => (
              <div
                key={lvl.id}
                className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center rounded-xl border border-white/10 bg-zinc-950/70 p-3"
              >
                <input
                  type="text"
                  value={lvl.name}
                  onChange={(e) => updateLevel(idx, { name: e.target.value })}
                  placeholder="Nombre del nivel"
                  className="md:col-span-2 rounded-lg border border-white/10 bg-zinc-900 px-2.5 py-1.5 text-xs text-white"
                />
                <input
                  type="number"
                  min={0}
                  value={lvl.minVisits}
                  onChange={(e) =>
                    updateLevel(idx, { minVisits: Math.max(0, Number(e.target.value) || 0) })
                  }
                  placeholder="Visitas mín."
                  title="Visitas mínimas"
                  className="md:col-span-2 rounded-lg border border-white/10 bg-zinc-900 px-2.5 py-1.5 text-xs text-white"
                />
                <input
                  type="number"
                  min={0}
                  step={10000}
                  value={lvl.minSpend}
                  onChange={(e) =>
                    updateLevel(idx, { minSpend: Math.max(0, Number(e.target.value) || 0) })
                  }
                  placeholder="Consumo mín. ($)"
                  title="Consumo mínimo en COP"
                  className="md:col-span-2 rounded-lg border border-white/10 bg-zinc-900 px-2.5 py-1.5 text-xs text-white"
                />
                <input
                  type="text"
                  value={lvl.description}
                  onChange={(e) => updateLevel(idx, { description: e.target.value })}
                  placeholder="Descripción / beneficios"
                  className="md:col-span-3 rounded-lg border border-white/10 bg-zinc-900 px-2.5 py-1.5 text-xs text-white"
                />
                <select
                  value={lvl.color}
                  onChange={(e) => updateLevel(idx, { color: e.target.value })}
                  className="md:col-span-2 rounded-lg border border-white/10 bg-zinc-900 px-2 py-1.5 text-xs text-white"
                >
                  {LEVEL_COLOR_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <div className="md:col-span-1 flex items-center justify-end">
                  <button
                    type="button"
                    disabled={settings.levels.length <= 1}
                    onClick={() => removeLevel(idx)}
                    className="text-rose-400 hover:text-rose-300 disabled:opacity-30 p-1"
                    title="Eliminar nivel"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button
            type="submit"
            disabled={savingSettings}
            className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2 text-xs font-bold uppercase tracking-wider text-zinc-950 hover:bg-orange-400 disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" />
            {savingSettings ? "Guardando..." : "Guardar premios y niveles"}
          </button>
        </form>
      )}

      {/* Register New Member */}
      <form
        onSubmit={handleCreateMember}
        className="rounded-2xl border border-white/10 bg-zinc-900/70 p-5"
      >
        <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-orange-300 mb-3 flex items-center gap-2">
          <UserPlus className="h-4 w-4" />
          Registrar Nuevo Afiliado
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Nombre completo *"
            required
            className="rounded-xl border border-white/15 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500"
          />
          <input
            type="tel"
            value={newWhatsapp}
            onChange={(e) => setNewWhatsapp(e.target.value)}
            placeholder="WhatsApp (ej. 3001234567) *"
            required
            className="rounded-xl border border-white/15 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500"
          />
          <input
            type="text"
            value={newNickname}
            onChange={(e) => setNewNickname(e.target.value)}
            placeholder="Apodo (opcional)"
            className="rounded-xl border border-white/15 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500"
          />
          <button
            type="submit"
            disabled={creatingMember}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-zinc-950 hover:brightness-110 disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            {creatingMember ? "Guardando..." : "Registrar"}
          </button>
        </div>
      </form>

      {/* Search + Level Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar afiliado por nombre, apodo o número de WhatsApp..."
            className="w-full rounded-2xl border border-white/15 bg-zinc-900/70 pl-10 pr-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-orange-400 focus:outline-none"
          />
        </div>
        <select
          value={levelFilter}
          onChange={(e) => setLevelFilter(e.target.value)}
          aria-label="Filtrar por rango"
          className="rounded-2xl border border-white/15 bg-zinc-900/70 px-4 py-3 text-sm text-white focus:border-orange-400 focus:outline-none"
        >
          <option value="all">Todos los rangos ({members.length})</option>
          {(settings.levels?.length ? settings.levels : MEMBER_LEVELS).map((lvl) => (
            <option key={lvl.id} value={lvl.id}>
              {lvl.name} ({members.filter((m) => m.level.id === lvl.id).length})
            </option>
          ))}
        </select>
      </div>

      {/* Bulk selection bar */}
      {filteredMembers.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-zinc-900/60 px-4 py-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleSelectAllFiltered}
              className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-200 hover:text-orange-300 transition"
            >
              {filteredMembers.every((m) => selectedIds.includes(m.id)) ? (
                <CheckSquare className="h-4 w-4 text-orange-400" />
              ) : (
                <Square className="h-4 w-4 text-zinc-500" />
              )}
              {filteredMembers.every((m) => selectedIds.includes(m.id))
                ? "Quitar selección"
                : `Seleccionar todos (${filteredMembers.length})`}
            </button>

            {selectedIds.length > 0 && (
              <span className="rounded-full bg-orange-500/15 border border-orange-500/30 px-2.5 py-0.5 text-[11px] font-bold text-orange-300">
                {selectedIds.length} seleccionado(s)
              </span>
            )}
          </div>

          {selectedIds.length > 0 && (
            <button
              type="button"
              disabled={resettingStats}
              onClick={() => handleResetStats(selectedIds)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3.5 py-2 text-xs font-bold text-amber-300 hover:bg-amber-500/25 disabled:opacity-60 transition"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {resettingStats
                ? "Restableciendo..."
                : `Restablecer estadísticas (${selectedIds.length})`}
            </button>
          )}
        </div>
      )}

      {/* Members List */}
      {loading ? (
        <p className="text-sm text-zinc-400 py-8 text-center">Cargando afiliados...</p>
      ) : filteredMembers.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-zinc-900/40 p-8 text-center text-sm text-zinc-400">
          {members.length === 0
            ? "Aún no hay afiliados registrados. Usa el formulario de arriba para agregar el primero."
            : "No se encontraron afiliados con esa búsqueda."}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredMembers.map((m) => {
            const isExpanded = expandedId === m.id;
            return (
              <div
                key={m.id}
                className="rounded-2xl border border-white/10 bg-zinc-900/70 overflow-hidden"
              >
                {/* Row Summary */}
                <div
                  onClick={() => setExpandedId(isExpanded ? null : m.id)}
                  className="cursor-pointer flex flex-wrap items-center justify-between gap-3 p-4 hover:bg-white/[0.02] transition"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSelectMember(m.id);
                      }}
                      aria-label={`Seleccionar a ${m.name}`}
                      className="mt-0.5 text-zinc-400 hover:text-orange-400 transition"
                    >
                      {selectedIds.includes(m.id) ? (
                        <CheckSquare className="h-4 w-4 text-orange-400" />
                      ) : (
                        <Square className="h-4 w-4" />
                      )}
                    </button>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-white">{m.name}</span>
                        {m.nickname && (
                          <span className="text-xs text-orange-300">“{m.nickname}”</span>
                        )}
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${m.level.color}`}
                        >
                          {m.level.name}
                        </span>
                        {m.availableRewardsCount > 0 && (
                          <span className="rounded-full bg-emerald-400 px-2 py-0.5 text-[10px] font-black uppercase text-zinc-950">
                            🎁 {m.availableRewardsCount} premio(s)
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-zinc-400 mt-0.5">
                        {formatWhatsappDisplay(m.whatsapp)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-5">
                    <div className="text-right">
                      <p className="text-xs text-zinc-400">Visitas</p>
                      <p className="text-base font-black text-white">{m.visitCount}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-zinc-400">Consumo</p>
                      <p className="text-sm font-bold text-amber-300">
                        {formatCop(m.totalSpent)}
                      </p>
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="h-4 w-4 text-zinc-400" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-zinc-400" />
                    )}
                  </div>
                </div>

                {/* Expanded Panel */}
                {isExpanded && (
                  <div className="border-t border-white/10 bg-zinc-950/60 p-4 space-y-5">
                    {/* Quick Add Visit / Purchase */}
                    <form
                      onSubmit={(e) => handleAddVisit(m.id, e)}
                      className="rounded-xl border border-orange-500/25 bg-orange-500/5 p-3.5"
                    >
                      <p className="text-[11px] font-bold uppercase tracking-wider text-orange-300 mb-2.5">
                        + Registrar nueva visita y consumo
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                        <input
                          type="number"
                          min={0}
                          step={1000}
                          required
                          value={visitAmount}
                          onChange={(e) => setVisitAmount(e.target.value)}
                          placeholder="Monto gastado ($ COP) *"
                          className="sm:col-span-4 rounded-xl border border-white/15 bg-zinc-950 px-3 py-2 text-sm text-white"
                        />
                        <input
                          type="text"
                          value={visitNote}
                          onChange={(e) => setVisitNote(e.target.value)}
                          placeholder="Detalle (ej. Cubetazo + shots)"
                          className="sm:col-span-5 rounded-xl border border-white/15 bg-zinc-950 px-3 py-2 text-sm text-white"
                        />
                        <button
                          type="submit"
                          disabled={savingVisit}
                          className="sm:col-span-3 inline-flex items-center justify-center gap-1.5 rounded-xl bg-orange-500 px-3 py-2 text-xs font-bold uppercase tracking-wider text-zinc-950 hover:bg-orange-400 disabled:opacity-60"
                        >
                          <Plus className="h-4 w-4" />
                          {savingVisit ? "Guardando..." : "Sumar visita"}
                        </button>
                      </div>
                    </form>

                    {/* Rewards & Redeem */}
                    {m.rewardsStatus.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                          Estado de Premios
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                          {m.rewardsStatus.map((rs) => (
                            <div
                              key={rs.rule.id}
                              className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-zinc-900/70 px-3.5 py-2.5"
                            >
                              <div>
                                <p className="text-xs font-bold text-white">
                                  {rs.rule.title}
                                </p>
                                <p className="text-[11px] text-zinc-400">
                                  {rs.alreadyClaimedOnce
                                    ? "✓ Ya recibido en este ciclo"
                                    : rs.availableToRedeem > 0
                                    ? `Disponible (${rs.availableToRedeem})`
                                    : rs.rule.type === "visits"
                                    ? `Faltan ${rs.remainingForNext} visita(s)`
                                    : `Faltan ${formatCop(rs.remainingForNext)}`}
                                </p>
                              </div>
                              {rs.availableToRedeem > 0 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleRedeem(m.id, rs.rule.id, rs.rule.title)
                                  }
                                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-400 px-2.5 py-1.5 text-[11px] font-black uppercase text-zinc-950 hover:bg-emerald-300"
                                >
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                  Marcar recibido
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Action buttons: WhatsApp + Reset + Delete */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <a
                        href={buildWhatsappLink(m)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20 transition"
                      >
                        <MessageCircle className="h-4 w-4" />
                        Enviar resumen y enlace por WhatsApp
                      </a>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={resettingStats}
                          onClick={() => handleResetStats([m.id], m.name)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-500/20 disabled:opacity-60"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Restablecer estadísticas
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteMember(m)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Eliminar afiliado
                        </button>
                      </div>
                    </div>

                    {/* Recent visits */}
                    {m.visits.length > 0 && (
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-2">
                          Últimas visitas ({m.visits.length})
                        </p>
                        <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
                          {m.visits.map((v) => (
                            <div
                              key={v.id}
                              className="flex items-center justify-between gap-2 rounded-lg border border-white/5 bg-zinc-900/60 px-3 py-2 text-xs"
                            >
                              <div>
                                <span className="text-zinc-200 font-medium">
                                  {v.note || "Consumo en barra"}
                                </span>
                                <span className="ml-2 text-[11px] text-zinc-500">
                                  {formatShortDate(v.date)}
                                </span>
                              </div>
                              <div className="flex items-center gap-3">
                                <span className="font-bold text-amber-300">
                                  {formatCop(v.amount)}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteVisit(m.id, v.id)}
                                  className="text-zinc-500 hover:text-rose-400"
                                  title="Eliminar consumo"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Redeemed / Received Rewards History */}
                    {m.redemptions.length > 0 && (
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-300 mb-2 flex items-center gap-1.5">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Premios recibidos ({m.redemptions.length})
                        </p>
                        <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                          {m.redemptions.map((r) => (
                            <div
                              key={r.id}
                              className="flex items-center justify-between gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/5 px-3 py-2 text-xs"
                            >
                              <div>
                                <span className="text-emerald-200 font-semibold">
                                  {r.rewardTitle}
                                </span>
                                <span className="ml-2 text-[11px] text-zinc-400">
                                  {formatShortDate(r.date)}
                                  {r.note ? ` · ${r.note}` : ""}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleDeleteRedemption(m.id, r.id)}
                                className="text-zinc-500 hover:text-rose-400"
                                title="Deshacer entrega"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
