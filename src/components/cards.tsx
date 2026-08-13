import { Link } from "@tanstack/react-router";
import { Flame, Radio, Users } from "lucide-react";
import { useEffect } from "react";

import { ArticleImage } from "@/components/ArticleImage";
import { BookmarkButton } from "@/components/actions";
import { categoryAccent, categoryLabel, timeAgo } from "@/lib/format";
import { cacheArticles } from "@/lib/store";
import { cn } from "@/lib/utils";
import type { Article } from "@/lib/news/types";

/** Keeps recently seen articles available offline and for article lookup. */
export function useArticleCache(articles: Article[] | undefined) {
  useEffect(() => {
    if (articles?.length) cacheArticles(articles);
  }, [articles]);
}

function Meta({ article, className }: { article: Article; className?: string }) {
  return (
    <div className={cn("flex items-center gap-1.5 text-[11px] text-muted-foreground", className)}>
      <span className="font-semibold text-foreground/80">{article.sourceName}</span>
      <span aria-hidden>·</span>
      <time dateTime={article.publishedAt}>{timeAgo(article.publishedAt)}</time>
      {article.clusterSources.length > 0 ? (
        <>
          <span aria-hidden>·</span>
          <span className="inline-flex items-center gap-1">
            <Users className="h-3 w-3" aria-hidden />
            {article.clusterSources.length + 1} sources
          </span>
        </>
      ) : null}
    </div>
  );
}

function CategoryTag({ article, className }: { article: Article; className?: string }) {
  return (
    <span
      className={cn(
        "text-[10px] font-bold uppercase tracking-[0.14em]",
        categoryAccent(article.category),
        className,
      )}
    >
      {article.subcategory || categoryLabel(article.category)}
    </span>
  );
}

export function StatusPill({ breaking }: { breaking: boolean }) {
  return breaking ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-live px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-live-foreground">
      <Radio className="h-3 w-3" aria-hidden /> Breaking
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-accent-foreground">
      Latest
    </span>
  );
}

function articleLink(article: Article) {
  return { to: "/article/$articleId" as const, params: { articleId: article.id } };
}

/* ---------------------------------- Hero --------------------------------- */

export function HeroCard({ article }: { article: Article }) {
  return (
    <article className="card-surface overflow-hidden">
      <Link {...articleLink(article)} className="block">
        <div className="relative aspect-video w-full overflow-hidden bg-surface">
          <ArticleImage
            articleId={article.id}
            imageUrl={article.imageUrl}
            category={article.category}
            title={article.title}
            priority
            sizes="(max-width: 768px) 100vw, 720px"
          />
          <div className="absolute left-3 top-3">
            <StatusPill breaking={article.isBreaking} />
          </div>
        </div>
      </Link>
      <div className="space-y-2 p-4">
        <CategoryTag article={article} />
        <Link {...articleLink(article)}>
          <h2 className="font-display text-xl font-bold leading-snug">{article.title}</h2>
        </Link>
        {article.description ? (
          <p className="line-clamp-2-tight text-sm text-muted-foreground">{article.description}</p>
        ) : null}
        <div className="flex items-center justify-between pt-1">
          <Meta article={article} />
          <BookmarkButton article={article} />
        </div>
      </div>
    </article>
  );
}

/* -------------------------------- Standard ------------------------------- */

export function StandardCard({ article }: { article: Article }) {
  return (
    <article className="card-surface overflow-hidden">
      <Link {...articleLink(article)} className="block">
        <div className="relative aspect-video w-full overflow-hidden bg-surface">
          <ArticleImage
            articleId={article.id}
            imageUrl={article.imageUrl}
            category={article.category}
            title={article.title}
            sizes="(max-width: 768px) 100vw, 360px"
          />
        </div>
      </Link>
      <div className="space-y-1.5 p-3">
        <CategoryTag article={article} />
        <Link {...articleLink(article)}>
          <h3 className="line-clamp-2-tight font-display text-[15px] font-semibold leading-snug">{article.title}</h3>
        </Link>
        <div className="flex items-center justify-between">
          <Meta article={article} />
          <BookmarkButton article={article} />
        </div>
      </div>
    </article>
  );
}

/* ------------------------------- Horizontal ------------------------------ */

export function HorizontalCard({ article }: { article: Article }) {
  return (
    <article className="flex items-start gap-3 border-b border-border pb-4 last:border-0">
      <div className="min-w-0 flex-1 space-y-1.5">
        <CategoryTag article={article} />
        <Link {...articleLink(article)}>
          <h3 className="line-clamp-2-tight font-display text-sm font-semibold leading-snug">{article.title}</h3>
        </Link>
        <Meta article={article} />
      </div>
      <Link {...articleLink(article)} className="shrink-0">
        <div className="aspect-[4/3] w-24 overflow-hidden rounded-xl bg-surface sm:w-28">
          <ArticleImage
            articleId={article.id}
            imageUrl={article.imageUrl}
            category={article.category}
            title={article.title}
            sizes="120px"
          />
        </div>
      </Link>
    </article>
  );
}

/* --------------------------------- Compact ------------------------------- */

export function CompactCard({ article, index }: { article: Article; index?: number }) {
  return (
    <article className="flex items-center gap-3 border-b border-border py-3 last:border-0">
      {typeof index === "number" ? (
        <span className="w-5 shrink-0 font-display text-lg font-bold text-muted-foreground/60">{index + 1}</span>
      ) : null}
      <Link {...articleLink(article)} className="min-w-0 flex-1">
        <h3 className="line-clamp-2-tight text-sm font-semibold leading-snug">{article.title}</h3>
        <Meta article={article} className="mt-1" />
      </Link>
      <Link {...articleLink(article)} className="shrink-0">
        <div className="aspect-square w-14 overflow-hidden rounded-lg bg-surface">
          <ArticleImage
            articleId={article.id}
            imageUrl={article.imageUrl}
            category={article.category}
            title={article.title}
            sizes="64px"
          />
        </div>
      </Link>
    </article>
  );
}

/* -------------------------------- Breaking ------------------------------- */

export function BreakingCard({ article }: { article: Article }) {
  return (
    <article className="card-surface w-64 shrink-0 overflow-hidden sm:w-72">
      <Link {...articleLink(article)} className="block">
        <div className="relative aspect-video w-full overflow-hidden bg-surface">
          <ArticleImage
            articleId={article.id}
            imageUrl={article.imageUrl}
            category={article.category}
            title={article.title}
            sizes="288px"
          />
          <div className="absolute left-2 top-2">
            <StatusPill breaking={article.isBreaking} />
          </div>
        </div>
        <div className="space-y-1.5 p-3">
          <h3 className="line-clamp-2-tight font-display text-sm font-semibold leading-snug">{article.title}</h3>
          <Meta article={article} />
        </div>
      </Link>
    </article>
  );
}

export function BreakingNewsCarousel({ articles }: { articles: Article[] }) {
  return (
    <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 no-scrollbar">
      {articles.map((a) => (
        <div key={a.id} className="snap-start">
          <BreakingCard article={a} />
        </div>
      ))}
    </div>
  );
}

/* --------------------------------- Sports -------------------------------- */

export function SportsCard({ article }: { article: Article }) {
  return (
    <article className="card-surface flex gap-3 overflow-hidden p-3">
      <Link {...articleLink(article)} className="shrink-0">
        <div className="aspect-[4/3] w-24 overflow-hidden rounded-lg bg-surface">
          <ArticleImage
            articleId={article.id}
            imageUrl={article.imageUrl}
            category={article.category}
            title={article.title}
            sizes="120px"
          />
        </div>
      </Link>
      <div className="min-w-0 flex-1 space-y-1">
        <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-cat-sports">
          {article.subcategory || "Sport"}
        </span>
        <Link {...articleLink(article)}>
          <h3 className="line-clamp-2-tight text-sm font-semibold leading-snug">{article.title}</h3>
        </Link>
        <Meta article={article} />
      </div>
      <BookmarkButton article={article} className="self-start" />
    </article>
  );
}

/* --------------------------------- Topic --------------------------------- */

export function TopicChip({
  label,
  to,
  params,
  active,
  onClick,
}: {
  label: string;
  to?: string;
  params?: Record<string, string>;
  active?: boolean;
  onClick?: () => void;
}) {
  const className = cn(
    "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-[13px] font-semibold transition-colors",
    active
      ? "border-primary bg-primary text-primary-foreground"
      : "border-border bg-card text-foreground hover:bg-accent",
  );
  if (to) {
    return (
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      <Link to={to as any} params={params as any} className={className}>
        {label}
      </Link>
    );
  }
  return (
    <button type="button" onClick={onClick} aria-pressed={active} className={className}>
      {label}
    </button>
  );
}

export function TrendingBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-accent-foreground">
      <Flame className="h-3 w-3" aria-hidden /> Trending
    </span>
  );
}

export function ArticleList({ articles }: { articles: Article[] }) {
  return (
    <div className="space-y-4">
      {articles.map((a) => (
        <HorizontalCard key={a.id} article={a} />
      ))}
    </div>
  );
}

export function StandardGrid({ articles }: { articles: Article[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {articles.map((a) => (
        <StandardCard key={a.id} article={a} />
      ))}
    </div>
  );
}
