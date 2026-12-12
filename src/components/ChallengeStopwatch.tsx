"use client";

import { useEffect, useRef, useState } from "react";
import { Play, Pause, RotateCcw, Timer } from "lucide-react";
import type { StopwatchConfig } from "@/lib/db";
import { splitTimeMs } from "@/lib/time";

interface ChallengeStopwatchProps {
  config: StopwatchConfig;
}

export function ChallengeStopwatch({ config }: ChallengeStopwatchProps) {
  const [mode, setMode] = useState<"stopwatch" | "countdown">(config.defaultMode);
  const [running, setRunning] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);

  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const accumulatedRef = useRef<number>(0);

  const COUNTDOWN_TOTAL_MS = Math.max(5, config.countdownSeconds) * 1000;

  useEffect(() => {
    if (!running) {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      return;
    }

    startTimeRef.current = performance.now();

    const tick = (now: number) => {
      const next = accumulatedRef.current + (now - startTimeRef.current);
      if (mode === "countdown" && next >= COUNTDOWN_TOTAL_MS) {
        accumulatedRef.current = COUNTDOWN_TOTAL_MS;
        setElapsedMs(COUNTDOWN_TOTAL_MS);
        setRunning(false);
        return;
      }
      setElapsedMs(next);
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [running, mode]);

  const toggleRun = () => {
    if (running) {
      accumulatedRef.current = elapsedMs;
      setRunning(false);
    } else {
      if (mode === "countdown" && elapsedMs >= COUNTDOWN_TOTAL_MS) {
        accumulatedRef.current = 0;
        setElapsedMs(0);
      }
      setRunning(true);
    }
  };

  const reset = () => {
    setRunning(false);
    accumulatedRef.current = 0;
    setElapsedMs(0);
  };

  const switchMode = (nextMode: "stopwatch" | "countdown") => {
    setRunning(false);
    accumulatedRef.current = 0;
    setElapsedMs(0);
    setMode(nextMode);
  };

  const displaySeconds =
    mode === "countdown"
      ? Math.max(0, (COUNTDOWN_TOTAL_MS - elapsedMs) / 1000)
      : elapsedMs / 1000;

  const isFinished = mode === "countdown" && elapsedMs >= COUNTDOWN_TOTAL_MS;

  if (!config.enabled) return null;

  return (
    <div className="relative border-b border-white/10 py-16 sm:py-24 lg:py-28">
      {/* Ambient sunset glow behind the clock */}
      <div className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 mx-auto h-72 max-w-3xl bg-gradient-to-r from-amber-500/15 via-orange-500/20 to-rose-500/15 blur-3xl" />

      <div className="relative flex flex-col items-center text-center gap-8 sm:gap-10">
        {/* Header & Mode Switcher */}
        <div className="flex flex-col items-center gap-4">
          <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold uppercase tracking-[0.28em] text-orange-400">
            <Timer className="h-4 w-4 sm:h-5 sm:w-5" />
            Cronómetro Oficial en Vivo
          </span>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => switchMode("stopwatch")}
              className={`rounded-full px-5 py-2 text-xs sm:text-sm font-semibold uppercase tracking-wider transition ${
                mode === "stopwatch"
                  ? "bg-orange-500 text-zinc-950 shadow-lg shadow-orange-500/25"
                  : "border border-white/15 text-zinc-400 hover:border-white/30 hover:text-white"
              }`}
            >
              {config.stopwatchLabel}
            </button>
            <button
              type="button"
              onClick={() => switchMode("countdown")}
              className={`rounded-full px-5 py-2 text-xs sm:text-sm font-semibold uppercase tracking-wider transition ${
                mode === "countdown"
                  ? "bg-amber-400 text-zinc-950 shadow-lg shadow-amber-400/25"
                  : "border border-white/15 text-zinc-400 hover:border-white/30 hover:text-white"
              }`}
            >
              {config.countdownLabel}
            </button>
          </div>
        </div>

        {/* Massive Digital Stopwatch Readout */}
        {(() => {
          const { main, ms } = splitTimeMs(displaySeconds);
          return (
            <div
              className={`inline-flex items-baseline font-mono font-bold tracking-tight tabular-nums leading-none drop-shadow-2xl ${
                isFinished
                  ? "text-rose-500 animate-pulse"
                  : running
                  ? "text-amber-400"
                  : "text-white"
              }`}
            >
              <span className="text-7xl sm:text-9xl lg:text-[10rem] xl:text-[12rem]">
                {main}
              </span>
              <span className="ml-2 sm:ml-3 text-3xl sm:text-5xl lg:text-6xl xl:text-7xl opacity-80">
                {ms}
              </span>
            </div>
          );
        })()}

        {/* Large Tactile Controls */}
        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <button
            type="button"
            onClick={toggleRun}
            className={`inline-flex items-center gap-2.5 rounded-full px-9 sm:px-12 py-4 text-sm sm:text-base font-bold uppercase tracking-wider shadow-xl transition ${
              running
                ? "bg-rose-500 text-white shadow-rose-500/25 hover:bg-rose-600"
                : "bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 text-zinc-950 shadow-orange-500/25 hover:brightness-110"
            }`}
          >
            {running ? (
              <>
                <Pause className="h-5 w-5" /> Detener
              </>
            ) : (
              <>
                <Play className="h-5 w-5" /> Iniciar
              </>
            )}
          </button>

          <button
            type="button"
            onClick={reset}
            aria-label="Reiniciar cronómetro"
            className="inline-flex items-center gap-2.5 rounded-full border border-white/20 px-8 py-4 text-sm sm:text-base font-semibold uppercase tracking-wider text-zinc-200 transition hover:border-orange-400 hover:text-orange-300"
          >
            <RotateCcw className="h-5 w-5" />
            Reiniciar
          </button>
        </div>
      </div>
    </div>
  );
}
