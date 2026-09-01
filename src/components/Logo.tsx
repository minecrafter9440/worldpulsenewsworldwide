import { cn } from "@/lib/utils";

/** WorldPulse mark: a globe meridian grid crossed by a single pulse line. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" role="img" aria-label="WorldPulse" className={cn("h-7 w-7", className)}>
      <circle cx="20" cy="20" r="18.5" fill="none" stroke="currentColor" strokeWidth="1.6" opacity="0.9" />
      <g stroke="currentColor" strokeWidth="1" fill="none" opacity="0.45">
        <ellipse cx="20" cy="20" rx="8" ry="18.5" />
        <path d="M2.4 14h35.2M2.4 26h35.2" />
      </g>
      <path
        d="M3 20h6l3-6 4.5 12 3.5-7 2.5 3H37"
        fill="none"
        stroke="var(--color-live)"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function LogoWordmark({
  className,
  withTagline = false,
}: {
  className?: string;
  withTagline?: boolean;
}) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <LogoMark className="h-8 w-8 text-foreground" />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[21px] font-bold tracking-tight">
          World<span className="italic">Pulse</span>
        </span>
        {withTagline ? (
          <span className="mt-1 kicker text-[9px] text-muted-foreground">The World. In Focus.</span>
        ) : null}
      </span>
    </span>
  );
}
