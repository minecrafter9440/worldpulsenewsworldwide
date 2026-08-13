import { AlertTriangle, Inbox, RefreshCw, WifiOff } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-lg bg-muted", className)} />;
}

export function HeroSkeleton() {
  return (
    <div className="space-y-3">
      <Skeleton className="aspect-video w-full rounded-2xl" />
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-6 w-11/12" />
      <Skeleton className="h-6 w-8/12" />
    </div>
  );
}

export function CardListSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex gap-3">
          <Skeleton className="h-20 w-28 shrink-0 rounded-xl" />
          <div className="flex-1 space-y-2 py-1">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-3 w-24" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function CarouselSkeleton() {
  return (
    <div className="flex gap-3 overflow-hidden">
      {Array.from({ length: 3 }).map((_, i) => (
        <Skeleton key={i} className="h-44 w-64 shrink-0 rounded-2xl" />
      ))}
    </div>
  );
}

export function ErrorState({
  title = "Something went wrong",
  body = "We couldn't load this section. Other parts of WorldPulse keep working.",
  onRetry,
}: {
  title?: string;
  body?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="card-surface flex flex-col items-center gap-3 px-6 py-8 text-center">
      <AlertTriangle className="h-7 w-7 text-destructive" aria-hidden />
      <div>
        <p className="font-display text-base font-semibold">{title}</p>
        <p className="mt-1 text-sm text-muted-foreground">{body}</p>
      </div>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="mt-1 inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
        >
          <RefreshCw className="h-4 w-4" /> Try Again
        </button>
      ) : null}
    </div>
  );
}

export function EmptyState({
  title,
  body,
  icon,
  action,
}: {
  title: string;
  body?: string;
  icon?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border px-6 py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent text-accent-foreground">
        {icon ?? <Inbox className="h-6 w-6" aria-hidden />}
      </div>
      <p className="font-display text-base font-semibold">{title}</p>
      {body ? <p className="max-w-xs text-sm text-muted-foreground">{body}</p> : null}
      {action}
    </div>
  );
}

export function OfflineNotice({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="card-surface flex items-center gap-3 px-4 py-3">
      <WifiOff className="h-5 w-5 text-muted-foreground" aria-hidden />
      <div className="flex-1">
        <p className="text-sm font-semibold">You're offline</p>
        <p className="text-xs text-muted-foreground">Showing your saved and recently cached stories.</p>
      </div>
      <button
        type="button"
        onClick={onRetry}
        className="rounded-full border border-border px-3 py-1.5 text-xs font-semibold"
      >
        Try Again
      </button>
    </div>
  );
}

export function StaleNotice() {
  return (
    <p className="rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">
      Showing cached stories — live refresh unavailable right now.
    </p>
  );
}

export function SectionHeading({
  title,
  action,
  accent,
}: {
  title: string;
  action?: ReactNode;
  accent?: string;
}) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3">
      <h2 className="flex items-center gap-2 font-display text-lg font-bold tracking-tight">
        <span className={cn("inline-block h-4 w-1 rounded-full bg-current", accent ?? "text-primary")} aria-hidden />
        {title}
      </h2>
      {action}
    </div>
  );
}
