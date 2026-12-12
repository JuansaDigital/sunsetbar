import { Trophy, Beer, Users, Crown } from "lucide-react";
import type { ChallengeConfig, PaidContestant } from "@/lib/db";

interface PaidChallengeBoardProps {
  contestants: PaidContestant[];
  challenge: ChallengeConfig;
}

export function PaidChallengeBoard({
  contestants,
  challenge,
}: PaidChallengeBoardProps) {
  const sorted = [...contestants].sort((a, b) => b.beersCount - a.beersCount);
  const topThree = sorted.slice(0, 3);
  const leader = sorted[0];

  return (
    <section
      id="beer-challenge"
      className="relative w-full border-t border-white/10 bg-[#09090b] py-20 sm:py-28 px-5 sm:px-10 lg:px-16 2xl:px-24"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 mx-auto h-80 max-w-5xl bg-gradient-to-b from-amber-500/15 via-orange-500/5 to-transparent blur-3xl" />

      <div className="relative w-full">
        {/* Header + Open Metrics Strip */}
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between border-b border-white/10 pb-10">
          <div>
            {challenge.badge?.trim() && (
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-amber-400">
                <Crown className="h-4 w-4" />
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
                Récord 1 Min
              </div>
              <div className="mt-1 font-display text-4xl sm:text-5xl text-amber-400 leading-none">
                {leader ? `${leader.beersCount} 🍺` : "--"}
              </div>
            </div>
            <div className="h-10 w-px bg-white/10 hidden sm:block" />
            <div>
              <div className="flex items-center gap-1.5 text-xs uppercase tracking-widest text-zinc-400">
                <Users className="h-3.5 w-3.5 text-orange-400" />
                Inscritos
              </div>
              <div className="mt-1 font-display text-4xl sm:text-5xl text-white leading-none">
                {sorted.length}
              </div>
            </div>
          </div>
        </div>

        {/* Top 3 Open Editorial Strip — Photo ONLY on #1 */}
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
                        isFirst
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
                        <Trophy className="h-4 w-4" /> Líder Actual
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
                    <div>
                      <span className="font-display text-5xl sm:text-6xl text-amber-400 leading-none">
                        {person.beersCount}
                      </span>
                      <span className="ml-2 text-xs uppercase tracking-widest text-zinc-400">
                        cervezas / 1 min
                      </span>
                    </div>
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

        {/* Full Leaderboard */}
        <div className="mt-10 w-full">
          <div className="flex items-center justify-between pb-3 border-b border-white/15 text-[11px] uppercase tracking-[0.2em] text-zinc-500">
            <span>Clasificación Oficial (1 Minuto)</span>
            <span>Cervezas</span>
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
                <div className="col-span-4 sm:col-span-2 text-right font-mono text-xl sm:text-2xl font-bold text-amber-400">
                  {person.beersCount} 🍺
                </div>
              </div>
            ))}
            {sorted.length === 0 && (
              <div className="py-12 text-center text-zinc-400">
                {challenge.emptyMessage || "Aún no hay participantes registrados."}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
