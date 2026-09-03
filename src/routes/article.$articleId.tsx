import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ExternalLink, Users } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { AppHeader, PageShell } from "@/components/AppHeader";
import { ArticleImage } from "@/components/ArticleImage";
import { BookmarkButton, ShareButton } from "@/components/actions";
import { HorizontalCard, StatusPill, TopicChip } from "@/components/cards";
import { CardListSkeleton, EmptyState, ErrorState, HeroSkeleton, SectionHeading } from "@/components/states";
import { categoryLabel, formatDate, readingTime, timeAgo } from "@/lib/format";
import { articleQuery, topStoriesQuery } from "@/lib/news/queries";
import type { Article } from "@/lib/news/types";
import { getCachedArticle, recordView, usePreferences } from "@/lib/store";

export const Route = createFileRoute("/article/$articleId")({
  loader: ({ params, context }) => context.queryClient.ensureQueryData(articleQuery(params.articleId)),
  head: ({ loaderData }) => {
    const a = loaderData as Article | null | undefined;
    if (!a) {
      return {
        meta: [
          { title: "Story unavailable | WorldPulse" },
          { name: "robots", content: "noindex" },
          { name: "description", content: "This story could not be loaded." },
        ],
      };
    }
    const desc = (a.description || a.title).slice(0, 155);
    return {
      meta: [
        { title: `${a.title.slice(0, 70)} | WorldPulse` },
        { name: "description", content: desc },
        { property: "og:title", content: a.title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "article" },
        ...(a.imageUrl.startsWith("https://")
          ? [
              { property: "og:image", content: a.imageUrl },
              { name: "twitter:image", content: a.imageUrl },
            ]
          : []),
      ],
    };
  },
  component: ArticlePage,
  pendingComponent: () => (
    <>
      <AppHeader showBack compact />
      <PageShell>
        <div className="space-y-4">
          <HeroSkeleton />
          <CardListSkeleton count={2} />
        </div>
      </PageShell>
    </>
  ),
  errorComponent: () => (
    <>
      <AppHeader showBack compact />
      <PageShell>
        <ErrorState title="This story didn't load" onRetry={() => window.location.reload()} />
      </PageShell>
    </>
  ),
});

function ArticlePage() {
  const { articleId } = Route.useParams();
  const { data } = useSuspenseQuery(articleQuery(articleId));
  const { prefs } = usePreferences();
  const [fallback, setFallback] = useState<Article | null>(null);

  useEffect(() => {
    if (!data) setFallback(getCachedArticle(articleId));
  }, [data, articleId]);

  const article = data ?? fallback;

  useEffect(() => {
    if (article) recordView(article);
  }, [article]);

  const related = useQuery({ ...topStoriesQuery(), enabled: Boolean(article) });

  const [more, sameStory] = useMemo(() => {
    const all = related.data?.articles ?? [];
    if (!article) return [[], []] as [Article[], Article[]];
    return [
      all.filter((a) => a.id !== article.id && a.category === article.category).slice(0, 6),
      all.filter((a) => a.id !== article.id && a.sourceName === article.sourceName).slice(0, 4),
    ] as [Article[], Article[]];
  }, [related.data, article]);

  if (!article) {
    return (
      <>
        <AppHeader showBack compact />
        <PageShell>
          <EmptyState
            title="Story not available"
            body="This story is no longer in the live feed. Try the latest headlines instead."
            action={
              <Link to="/" className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
                Back to Home
              </Link>
            }
          />
        </PageShell>
      </>
    );
  }

  const paragraphs = article.content
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <>
      <AppHeader showBack compact title={article.sourceName} subtitle={timeAgo(article.publishedAt)} />
      <PageShell>
        <article className="mx-auto max-w-2xl" style={{ fontSize: `${prefs.textScale}rem` }}>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <StatusPill breaking={article.isBreaking} />
            <Link
              to="/category/$category"
              params={{ category: article.category }}
              className="text-[11px] font-bold uppercase tracking-[0.14em] text-primary"
            >
              {article.subcategory || categoryLabel(article.category)}
            </Link>
          </div>

          <h1 className="font-display text-[1.65rem] font-extrabold leading-tight tracking-tight">{article.title}</h1>

          <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
            <span className="font-semibold text-foreground">{article.sourceName}</span>
            {article.author ? <span>· {article.author}</span> : null}
            <span>· {formatDate(article.publishedAt)}</span>
            <span>· {readingTime(article.content)} min read</span>
          </div>

          <div className="mt-4 flex items-center gap-2">
            <BookmarkButton article={article} variant="solid" />
            <ShareButton article={article} />
            <a
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-bold text-primary-foreground"
            >
              Read full story <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="mt-5 overflow-hidden rounded-2xl">
            <ArticleImage
              articleId={article.id}
              imageUrl={article.imageUrl}
              title={article.title}
              category={article.category}
              className="aspect-[16/9] w-full"
              priority
            />

          </div>

          <div className="mt-6 space-y-4 leading-relaxed text-foreground/90">
            {article.description ? <p className="text-lg font-medium">{article.description}</p> : null}
            {paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>

          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 flex items-center justify-between rounded-2xl border border-border bg-card px-4 py-4 text-sm font-semibold"
          >
            <span>
              Continue reading at {article.sourceName}
              <span className="block text-xs font-normal text-muted-foreground">
                Full article, images and video on the publisher's site
              </span>
            </span>
            <ExternalLink className="h-4 w-4 shrink-0" />
          </a>

          {article.tags.length ? (
            <div className="mt-6 flex flex-wrap gap-2">
              {article.tags.slice(0, 8).map((t) => (
                <TopicChip key={t} label={t} to="/topic/$topic" params={{ topic: t }} />
              ))}
            </div>
          ) : null}

          {article.clusterSources.length ? (
            <section className="mt-8" aria-label="Other sources on this story">
              <SectionHeading title="Also reported by" />
              <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
                {article.clusterSources.map((s) => (
                  <li key={s.url}>
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-4 py-3 text-sm font-semibold hover:bg-accent"
                    >
                      <Users className="h-4 w-4 text-muted-foreground" aria-hidden />
                      {s.sourceName}
                      <ExternalLink className="ml-auto h-3.5 w-3.5 text-muted-foreground" />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {more.length ? (
            <section className="mt-9" aria-label="Related stories">
              <SectionHeading title="Related stories" />
              <div className="space-y-4">
                {more.map((a) => (
                  <HorizontalCard key={a.id} article={a} />
                ))}
              </div>
            </section>
          ) : null}

          {sameStory.length ? (
            <section className="mt-9" aria-label={`More from ${article.sourceName}`}>
              <SectionHeading title={`More from ${article.sourceName}`} />
              <div className="space-y-4">
                {sameStory.map((a) => (
                  <HorizontalCard key={a.id} article={a} />
                ))}
              </div>
            </section>
          ) : null}
        </article>
      </PageShell>
    </>
  );
}
