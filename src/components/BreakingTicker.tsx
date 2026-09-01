import { Link } from "@tanstack/react-router";

import { timeAgo } from "@/lib/format";
import type { Article } from "@/lib/news/types";

/**
 * Breaking-news ticker. CSS marquee (GPU-cheap), pauses on hover/focus/touch,
 * and disabled entirely under prefers-reduced-motion (list stays scrollable).
 */
export function BreakingTicker({ articles }: { articles: Article[] }) {
  const items = articles.slice(0, 12);
  if (!items.length) return null;

  const strip = (keyPrefix: string) =>
    items.map((a) => (
      <Link
        key={`${keyPrefix}-${a.id}`}
        to="/article/$articleId"
        params={{ articleId: a.id }}
        className="inline-flex shrink-0 items-center gap-2 px-4 text-[13px] text-primary-foreground/90 transition-colors hover:text-primary-foreground"
      >
        <span className="h-1 w-1 shrink-0 rounded-full bg-primary-foreground/50" aria-hidden />
        <span className="truncate">{a.title}</span>
        <span className="shrink-0 text-[11px] text-primary-foreground/60">{timeAgo(a.publishedAt)}</span>
      </Link>
    ));

  return (
    <section aria-label="Breaking news" className="border-b border-border bg-brand text-brand-foreground">
      <div className="mx-auto flex max-w-7xl items-stretch lg:px-6">
        <p className="flex shrink-0 items-center gap-2 bg-live px-3 py-2 text-live-foreground">
          <span className="relative flex h-2 w-2" aria-hidden>
            <span className="absolute inset-0 animate-ping rounded-full bg-live-foreground/60" />
            <span className="relative h-2 w-2 rounded-full bg-live-foreground" />
          </span>
          <span className="kicker text-[10px]">Breaking</span>
        </p>
        <div className="group relative flex min-w-0 flex-1 items-center overflow-hidden">
          <div className="flex w-max animate-marquee items-center whitespace-nowrap py-2 [animation-play-state:running] group-focus-within:[animation-play-state:paused] group-hover:[animation-play-state:paused] motion-reduce:animate-none motion-reduce:overflow-x-auto">
            {strip("a")}
            <span aria-hidden className="flex">
              {strip("b")}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
