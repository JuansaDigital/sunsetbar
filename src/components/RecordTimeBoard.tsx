"use client";

import { useState } from "react";
import { Trophy, Timer, Flame, Beer, Users } from "lucide-react";
import type { ChallengeConfig, Contestant } from "@/lib/db";
import { DigitalTime } from "@/components/DigitalTime";

interface RecordTimeBoardProps {
  contestants: Contestant[];
  challenge: ChallengeConfig;
}

function matchesCategory(drink: string, category: string): boolean {
  const norm = (s: string) =>
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  return norm(drink).includes(norm(category));
}

export function RecordTimeBoard({
  contestants,
  challenge,
}: RecordTimeBoardProps) {
  const categories =
    challenge.beerCategories && challenge.beerCategories.length > 0
      ? challenge.beerCategories
      : ["Águila", "Club Colombia", "Corona"];

  const [selectedCategory, setSelectedCategory] = useState<string>(categories[0]);

  const activeContestants = contestants.filter((c) => c.timeSeconds > 0);

  const filtered =
    selectedCategory === "all"
      ? activeContestants
      : activeContestants.filter((c) => matchesCategory(c.drink, selectedCategory));

  const sorted = [...filtered].sort((a, b) => a.timeSeconds - b.timeSeconds);
  const topThree = sorted.slice(0, 3);
  const bestTime = sorted[0]?.timeSeconds ?? 0;
  const avgTime =
    sorted.length > 0
      ? sorted.reduce((acc, c) => acc + c.timeSeconds, 0) / sorted.length
      : 0;

  return (
    <section
      id="record-time"
      className="relative w-full border-t border-white/10 bg-[#09090b] py-20 sm:py-28 px-5 sm:px-10 lg:px-16 2xl:px-24"
    >
      {/* Subtle sunset glow */}
      <div className="pointer-events-none absolute inset-x-0 top-0 mx-auto h-80 max-w-5xl bg-gradient-to-b from-orange-500/15 via-rose-500/5 to-transparent blur-3xl" />

      <div className="relative w-full">
        {/* Header + Open Metrics Strip (no boxes) */}
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between border-b border-white/10 pb-10">
          <div>
            {challenge.badge?.trim() && (
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-orange-400">
                <Flame className="h-4 w-4" />
                {challenge.badge}
              </span>
            )}
            <h2 className="mt-2 font-display text-5xl sm:text-6xl lg:text-7xl tracking-wide text-white leading-none">
              {challenge.title}
            </h2>
            {challenge.description?.trim() && (
              <p className="mt-3 max-w-xl text-sm sm:text-base text-zinc-400">
                {challenge.description}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-8 sm:gap-12">
            <div>
              <div className="flex items-center gap-1.5 text-xs uppercase tracking-widest text-zinc-400">
                <Trophy className="h-3.5 w-3.5 text-amber-400" />
                Récord Actual
              </div>
              <div className="mt-1 text-3xl sm:text-4xl text-amber-400 leading-none">
                {bestTime > 0 ? <DigitalTime seconds={bestTime} /> : "--"}
              </div>
            </div>
            <div className="h-10 w-px bg-white/10 hidden sm:block" />
            <div>
              <div className="flex items-center gap-1.5 text-xs uppercase tracking-widest text-zinc-400">
                <Users className="h-3.5 w-3.5 text-orange-400" />
                Retadores
              </div>
              <div className="mt-1 font-display text-4xl sm:text-5xl text-white leading-none">
                {sorted.length}
              </div>
            </div>
            <div className="h-10 w-px bg-white/10 hidden sm:block" />
            <div>
              <div className="flex items-center gap-1.5 text-xs uppercase tracking-widest text-zinc-400">
                <Timer className="h-3.5 w-3.5 text-rose-400" />
                Promedio
              </div>
              <div className="mt-1 text-3xl sm:text-4xl text-zinc-200 leading-none">
                {avgTime > 0 ? <DigitalTime seconds={avgTime} /> : "--"}
              </div>
            </div>
          </div>
        </div>

        {/* 3 Beer Categories Selector & Current Leaders */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-3">
          {categories.map((cat) => {
            const catList = activeContestants
              .filter((c) => matchesCategory(c.drink, cat))
              .sort((a, b) => a.timeSeconds - b.timeSeconds);
            const leader = catList[0];
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`text-left rounded-2xl border p-4 sm:p-5 transition ${
                  isActive
                    ? "border-orange-400 bg-orange-500/15 ring-1 ring-orange-400/40"
                    : "border-white/10 bg-zinc-900/50 hover:border-white/25"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-orange-300">
                    <Beer className="h-4 w-4" />
                    {cat}
                  </span>
                  <span className="text-[11px] font-semibold text-zinc-400">
                    {catList.length} retador(es)
                  </span>
                </div>
                <div className="mt-3 flex items-baseline justify-between gap-2">
                  <div className="text-2xl sm:text-3xl font-black text-amber-400 leading-none">
                    {leader ? <DigitalTime seconds={leader.timeSeconds} /> : "--"}
                  </div>
                  <span className="truncate text-xs text-zinc-300 font-medium">
                    {leader ? `🏆 ${leader.name}` : "Sin récord aún"}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 border-b border-white/10 pb-6">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition ${
                selectedCategory === cat
                  ? "bg-orange-500 text-zinc-950"
                  : "border border-white/10 bg-zinc-900 text-zinc-300 hover:border-orange-400/50"
              }`}
            >
              {cat}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition ${
              selectedCategory === "all"
                ? "bg-orange-500 text-zinc-950"
                : "border border-white/10 bg-zinc-900 text-zinc-300 hover:border-orange-400/50"
            }`}
          >
            Ver todas ({activeContestants.length})
          </button>
        </div>

        {/* Top 3 Open Editorial Strip (hairline dividers, no boxes) */}
        {topThree.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-white/10 border-b border-white/10">
            {topThree.map((person, index) => {
              const isFirst = index === 0;
              return (
                <div
                  key={person.id}
                  className="py-8 md:py-10 md:px-8 first:md:pl-0 last:md:pr-0 flex flex-col justify-between gap-6"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`font-display text-4xl sm:text-5xl leading-none ${
                        index === 0
                          ? "text-amber-400"
                          : index === 1
                          ? "text-zinc-300"
                          : "text-orange-500"
                      }`}
                    >
                      0{index + 1}
                    </span>
                    {isFirst && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-amber-400">
                        <Trophy className="h-4 w-4" /> Líder
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-4">
                    {person.photoUrl && (
                      <img
                        src={person.photoUrl}
                        alt={person.name}
                        className={`h-16 w-16 sm:h-20 sm:w-20 shrink-0 rounded-full object-cover ring-2 shadow-lg ${
                          index === 0
                            ? "ring-amber-400 shadow-amber-500/20"
                            : index === 1
                            ? "ring-zinc-300 shadow-zinc-400/15"
                            : "ring-orange-500 shadow-orange-500/15"
                        }`}
                      />
                    )}
                    <div className="min-w-0">
                      <h3 className="text-2xl sm:text-3xl font-bold text-white tracking-tight truncate">
                        {person.name}
                      </h3>
                      {person.nickname && (
                        <p className="text-sm text-orange-300/90 mt-0.5 truncate">
                          &ldquo;{person.nickname}&rdquo;
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-baseline justify-between gap-4">
                    <span className="text-4xl sm:text-5xl text-amber-400 leading-none">
                      <DigitalTime seconds={person.timeSeconds} />
                    </span>
                    <div className="text-right">
                      <span className="inline-flex items-center gap-1 text-xs sm:text-sm text-zinc-300">
                        <Beer className="h-3.5 w-3.5 text-orange-400 shrink-0" />
                        {person.drink}
                      </span>
                      <span className="block text-xs text-zinc-500 mt-0.5">
                        {person.eventDate}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Full Leaderboard — Clean Borderless Rows */}
        <div className="mt-10 w-full">
          <div className="flex items-center justify-between pb-3 border-b border-white/15 text-[11px] uppercase tracking-[0.2em] text-zinc-500">
            <span>Clasificación Completa</span>
            <span>Tiempo</span>
          </div>

          <div className="divide-y divide-white/10">
            {sorted.map((person, index) => (
              <div
                key={person.id}
                className="grid grid-cols-12 items-center gap-3 py-4 sm:py-5 transition hover:bg-white/[0.02]"
              >
                <div className="col-span-2 sm:col-span-1 font-display text-2xl sm:text-3xl text-zinc-400">
                  #{index + 1}
                </div>
                <div className="col-span-6 sm:col-span-5">
                  <div className="text-base sm:text-lg font-semibold text-white">
                    {person.name}
                  </div>
                  {person.nickname && (
                    <div className="text-xs text-zinc-400">{person.nickname}</div>
                  )}
                  <div className="text-xs text-zinc-500 sm:hidden mt-0.5">
                    {person.drink}
                  </div>
                </div>
                <div className="hidden sm:block sm:col-span-4 text-sm text-zinc-300">
                  {person.drink}
                  <span className="ml-3 text-xs text-zinc-500">{person.eventDate}</span>
                </div>
                <div className="col-span-4 sm:col-span-2 text-right text-xl sm:text-2xl text-orange-400">
                  <DigitalTime seconds={person.timeSeconds} />
                </div>
              </div>
            ))}
            {sorted.length === 0 && (
              <div className="py-12 text-center text-zinc-400">
                Aún no hay tiempos registrados.
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
