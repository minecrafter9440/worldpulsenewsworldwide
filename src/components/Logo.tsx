import { cn } from "@/lib/utils";

/** GlobalNow mark: a globe meridian grid crossed by a single "right now" line. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" role="img" aria-label="GlobalNow" className={cn("h-7 w-7", className)}>
      <circle cx="20" cy="20" r="18.5" fill="none" stroke="currentColor" strokeWidth="1.6" opacity="0.9" />
      <g stroke="currentColor" strokeWidth="1" fill="none" opacity="0.4">
        <ellipse cx="20" cy="20" rx="8" ry="18.5" />
        <path d="M2.4 14h35.2M2.4 26h35.2" />
      </g>
      <path
        d="M4 24.5h8.5L16 12l4.5 15.5L24 20h12"
        fill="none"
        stroke="var(--color-primary)"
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
          Global<span className="text-primary">Now</span>
        </span>
        {withTagline ? (
          <span className="mt-1 kicker text-[9px] text-muted-foreground">The World. Right Now.</span>
        ) : null}
      </span>
    </span>
  );
}
