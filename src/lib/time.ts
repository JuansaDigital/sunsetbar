/**
 * Formats a duration in seconds as MM:SS.mmm (minutes, seconds, milliseconds).
 */
export function formatTimeMs(totalSeconds: number): string {
  const { main, ms } = splitTimeMs(totalSeconds);
  return `${main}.${ms}`;
}

/**
 * Splits a duration in seconds into main "MM:SS" and "mmm" for digital stopwatch display.
 */
export function splitTimeMs(totalSeconds: number): { main: string; ms: string } {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) {
    return { main: "00:00", ms: "000" };
  }
  const totalMs = Math.round(totalSeconds * 1000);
  const minutes = Math.floor(totalMs / 60000);
  const seconds = Math.floor((totalMs % 60000) / 1000);
  const ms = totalMs % 1000;
  return {
    main: `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`,
    ms: String(ms).padStart(3, "0"),
  };
}
