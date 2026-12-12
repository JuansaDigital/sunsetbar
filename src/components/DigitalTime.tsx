import { splitTimeMs } from "@/lib/time";

interface DigitalTimeProps {
  seconds: number;
  className?: string;
  msClassName?: string;
}

export function DigitalTime({
  seconds,
  className = "",
  msClassName = "text-[0.52em] ml-1 opacity-80",
}: DigitalTimeProps) {
  const { main, ms } = splitTimeMs(seconds);
  return (
    <span
      className={`inline-flex items-baseline font-mono font-bold tracking-tight tabular-nums leading-none ${className}`}
    >
      <span>{main}</span>
      <span className={msClassName}>{ms}</span>
    </span>
  );
}
