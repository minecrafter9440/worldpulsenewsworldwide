import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, notFound, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";

import { AppHeader, PageShell } from "@/components/AppHeader";
import { HeroCard, HorizontalCard, StandardGrid, TopicChip, useArticleCache } from "@/components/cards";
import { CardListSkeleton, EmptyState, ErrorState, HeroSkeleton, SectionHeading, StaleNotice } from "@/components/states";
import { categoryLabel } from "@/lib/format";
import { CATEGORIES } from "@/lib/news/feeds";
import { feedQuery } from "@/lib/news/queries";
import type { Category } from "@/lib/news/types";

const IDS = CATEGORIES.map((c) => c.id) as string[];

export const Route = createFileRoute("/category/$category")({
  loader: ({ params, context }) => {
    if (!IDS.includes(params.category)) throw notFound();
    return context.queryClient.ensureQueryData(feedQuery({ category: params.category as Category, limit: 60 }));
  },
  head: ({ params }) => {
    const label = categoryLabel(params.category);
    return {
      meta: [
        { title: `${label} news — latest headlines | WorldPulse` },
        { name: "description", content: `Latest ${label.toLowerCase()} news and analysis from trusted publishers worldwide, updated continuously.` },
        { property: "og:title", content: `${label} news — WorldPulse` },
        { property: "og:description", content: `Follow ${label.toLowerCase()} headlines from BBC, The Guardian, Al Jazeera, Reuters partners and more.` },
      ],
    };
  },
  component: CategoryPage,
  pendingComponent: () => (
    <>
      <AppHeader showBack title="Loading" />
      <PageShell>
        <div className="space-y-5">
          <HeroSkeleton />
          <CardListSkeleton />
        </div>
      </PageShell>
    </>
  ),
  notFoundComponent: () => (
    <>
      <AppHeader showBack title="Category" />
      <PageShell>
        <EmptyState title="Unknown category" body="That category doesn't exist in WorldPulse." />
      </PageShell>
    </>
  ),
  errorComponent: () => (
    <>
      <AppHeader showBack title="Category" />
      <PageShell>
        <ErrorState onRetry={() => window.location.reload()} />
      </PageShell>
    </>
  ),
});

function CategoryPage() {
  const { category } = Route.useParams();
  const { data } = useSuspenseQuery(feedQuery({ category: category as Category, limit: 60 }));
  const navigate = useNavigate();
  const [sub, setSub] = useState<string>("all");
  const [page, setPage] = useState(1);
  useArticleCache(data.articles);

  const subs = useMemo(() => {
    const set = new Set(data.articles.map((a) => a.subcategory).filter(Boolean));
    return ["all", ...Array.from(set).slice(0, 10)];
  }, [data.articles]);

  const filtered = sub === "all" ? data.articles : data.articles.filter((a) => a.subcategory === sub);
  const hero = filtered[0];
  const rest = filtered.slice(1, 1 + page * 10);

  return (
    <>
      <AppHeader showBack title={categoryLabel(category)} subtitle={`${data.articles.length} stories`} />
      <PageShell>
        <div className="space-y-6">
          {data.stale ? <StaleNotice /> : null}

          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
            {CATEGORIES.map((c) => (
              <TopicChip
                key={c.id}
                label={c.label}
                active={c.id === category}
                onClick={() => void navigate({ to: "/category/$category", params: { category: c.id } })}
              />
            ))}
          </div>

          {subs.length > 1 ? (
            <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
              {subs.map((s) => (
                <TopicChip
                  key={s}
                  label={s === "all" ? "All" : s}
                  active={s === sub}
                  onClick={() => {
                    setSub(s);
                    setPage(1);
                  }}
                />
              ))}
            </div>
          ) : null}

          {!filtered.length ? (
            <EmptyState title="No stories yet" body="Nothing published in this section right now. Check back shortly." />
          ) : (
            <>
              {hero ? <HeroCard article={hero} /> : null}
              <section aria-label="Top in this category">
                <SectionHeading title="Top stories" />
                <StandardGrid articles={filtered.slice(1, 7)} />
              </section>
              <section aria-label="More stories">
                <SectionHeading title="More" />
                <div className="space-y-4">
                  {rest.slice(6).map((a) => (
                    <HorizontalCard key={a.id} article={a} />
                  ))}
                </div>
                {1 + page * 10 < filtered.length ? (
                  <button
                    type="button"
                    onClick={() => setPage((p) => p + 1)}
                    className="mt-5 w-full rounded-full border border-border py-3 text-sm font-semibold hover:bg-muted"
                  >
                    Load more
                  </button>
                ) : null}
              </section>
            </>
          )}
        </div>
      </PageShell>
    </>
  );
}
