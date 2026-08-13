import { cn } from "@/lib/utils";

/** WorldPulse mark: globe meridians crossed by a live pulse wave. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" role="img" aria-label="WorldPulse" className={cn("h-8 w-8", className)}>
      <circle cx="24" cy="24" r="21" fill="var(--color-brand)" />
      <g stroke="var(--color-primary)" strokeWidth="1.6" fill="none" opacity="0.85">
        <circle cx="24" cy="24" r="15" />
        <ellipse cx="24" cy="24" rx="7" ry="15" />
        <path d="M9.6 19h28.8M9.6 29h28.8" />
      </g>
      <path
        d="M6 24h7l3.5-7 5 14 4-9 3 4h13"
        fill="none"
        stroke="var(--color-primary)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function LogoWordmark({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-2", className)}>
      <LogoMark className="h-8 w-8" />
      <span className="font-display text-[19px] font-extrabold tracking-tight">
        World<span className="text-primary">Pulse</span>
      </span>
    </span>
  );
}
