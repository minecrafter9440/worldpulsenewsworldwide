import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { AppHeader, PageShell } from "@/components/AppHeader";
import {
  BreakingNewsCarousel,
  CompactCard,
  HeroCard,
  HorizontalCard,
  SportsCard,
  StandardCard,
  useArticleCache,
} from "@/components/cards";
import { CardListSkeleton, CarouselSkeleton, ErrorState, HeroSkeleton, SectionHeading, StaleNotice } from "@/components/states";
import { CATEGORIES } from "@/lib/news/feeds";
import { topStoriesQuery } from "@/lib/news/queries";
import type { Article, Category } from "@/lib/news/types";
import { personalize, usePreferences, useNotifications } from "@/lib/store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "WorldPulse — Global news, intelligently organized" },
      {
        name: "description",
        content:
          "Real breaking news, world headlines, sports and technology from trusted publishers — personalized and beautifully organized.",
      },
      { property: "og:title", content: "WorldPulse — Global news, intelligently organized" },
      {
        property: "og:description",
        content: "Breaking world news, sports, cricket and technology from trusted publishers in one fast app.",
      },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(topStoriesQuery()),
  component: Home,
  pendingComponent: () => (
    <>
      <AppHeader />
      <PageShell>
        <div className="space-y-6">
          <CarouselSkeleton />
          <HeroSkeleton />
          <CardListSkeleton />
        </div>
      </PageShell>
    </>
  ),
  errorComponent: ({ error }) => (
    <>
      <AppHeader />
      <PageShell>
        <ErrorState body={error.message ? "We couldn't reach the news providers." : undefined} onRetry={() => window.location.reload()} />
      </PageShell>
    </>
  ),
});

function sectionFor(articles: Article[], category: Category, count = 4) {
  return articles.filter((a) => a.category === category).slice(0, count);
}

function Home() {
  const { data } = useSuspenseQuery(topStoriesQuery());
  const { prefs, hydrated } = usePreferences();
  const { push } = useNotifications();
  const navigate = useNavigate();
  const [page, setPage] = useState(1);

  useArticleCache(data.articles);

  useEffect(() => {
    if (hydrated && !prefs.onboarded) void navigate({ to: "/onboarding" });
  }, [hydrated, prefs.onboarded, navigate]);

  const breaking = useMemo(
    () => data.articles.filter((a) => a.isBreaking).concat(data.articles).slice(0, 10),
    [data.articles],
  );

  useEffect(() => {
    if (!prefs.notifications.breaking) return;
    const items = data.articles.filter((a) => a.isBreaking).slice(0, 3);
    if (items.length)
      push(
        items.map((a) => ({
          id: `breaking-${a.id}`,
          type: "breaking" as const,
          title: a.title,
          message: `${a.sourceName} · Breaking`,
          articleId: a.id,
          createdAt: a.publishedAt,
        })),
      );
  }, [data.articles, prefs.notifications.breaking, push]);

  const hero = data.articles[0];
  const personalized = useMemo(() => personalize(data.articles, prefs).slice(0, 6), [data.articles, prefs]);
  const trending = useMemo(
    () => [...data.articles].sort((a, b) => b.popularityScore - a.popularityScore).slice(0, 5),
    [data.articles],
  );
  const rest = data.articles.slice(1, 1 + page * 8);

  const sections: { category: Category; label: string }[] = [
    { category: "sports", label: "Sports" },
    { category: "technology", label: "Technology" },
    { category: "business", label: "Business" },
    { category: "world", label: "World" },
    { category: "entertainment", label: "Entertainment" },
  ];

  return (
    <>
      <AppHeader />
      <PageShell>
        <div className="space-y-9">
          {data.stale ? <StaleNotice /> : null}

          <section aria-label="Breaking and latest">
            <SectionHeading
              title={breaking.some((a) => a.isBreaking) ? "Breaking" : "Latest"}
              accent="text-live"
            />
            <BreakingNewsCarousel articles={breaking} />
          </section>

          {hero ? (
            <section aria-label="Top story">
              <HeroCard article={hero} />
            </section>
          ) : null}

          {personalized.length ? (
            <section aria-label="Your news">
              <SectionHeading
                title="Your News"
                action={
                  <Link to="/settings" className="text-xs font-semibold text-primary">
                    Tune
                  </Link>
                }
              />
              <div className="space-y-4">
                {personalized.map((a) => (
                  <HorizontalCard key={a.id} article={a} />
                ))}
              </div>
            </section>
          ) : null}

          <section aria-label="Trending">
            <SectionHeading title="Trending" accent="text-cat-entertainment" />
            <div>
              {trending.map((a, i) => (
                <CompactCard key={a.id} article={a} index={i} />
              ))}
            </div>
          </section>

          {sections.map(({ category, label }) => {
            const items = sectionFor(data.articles, category, 4);
            if (!items.length) return null;
            return (
              <section key={category} aria-label={label}>
                <SectionHeading
                  title={label}
                  action={
                    <Link
                      to="/category/$category"
                      params={{ category }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-primary"
                    >
                      See all <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  }
                />
                {category === "sports" ? (
                  <div className="space-y-3">
                    {items.map((a) => (
                      <SportsCard key={a.id} article={a} />
                    ))}
                  </div>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {items.map((a) => (
                      <StandardCard key={a.id} article={a} />
                    ))}
                  </div>
                )}
              </section>
            );
          })}

          <section aria-label="More stories">
            <SectionHeading title="More stories" />
            <div className="space-y-4">
              {rest.map((a) => (
                <HorizontalCard key={a.id} article={a} />
              ))}
            </div>
            {1 + page * 8 < data.articles.length ? (
              <button
                type="button"
                onClick={() => setPage((p) => p + 1)}
                className="mt-5 w-full rounded-full border border-border py-3 text-sm font-semibold hover:bg-muted"
              >
                Load more stories
              </button>
            ) : null}
          </section>

          <nav aria-label="Categories" className="flex flex-wrap gap-2 pt-2">
            {CATEGORIES.map((c) => (
              <Link
                key={c.id}
                to="/category/$category"
                params={{ category: c.id }}
                className="rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold"
              >
                {c.label}
              </Link>
            ))}
          </nav>
        </div>
      </PageShell>
    </>
  );
}
