import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Compass } from "lucide-react";

import { AppHeader, PageShell } from "@/components/AppHeader";
import { StandardGrid, TopicChip, useArticleCache } from "@/components/cards";
import { CardListSkeleton, ErrorState, SectionHeading, StaleNotice } from "@/components/states";
import { CATEGORIES, COUNTRIES, TOPICS } from "@/lib/news/feeds";
import { topStoriesQuery } from "@/lib/news/queries";
import { usePreferences } from "@/lib/store";

export const Route = createFileRoute("/discover")({
  head: () => ({
    meta: [
      { title: "Discover — categories, countries and topics | WorldPulse" },
      {
        name: "description",
        content: "Explore world news by category, country and topic: politics, business, technology, science, sports and more.",
      },
      { property: "og:title", content: "Discover news by category, country and topic" },
      { property: "og:description", content: "Browse every WorldPulse category, follow countries and jump into trending topics." },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(topStoriesQuery()),
  component: Discover,
  pendingComponent: () => (
    <>
      <AppHeader title="Discover" />
      <PageShell>
        <CardListSkeleton />
      </PageShell>
    </>
  ),
  errorComponent: () => (
    <>
      <AppHeader title="Discover" />
      <PageShell>
        <ErrorState onRetry={() => window.location.reload()} />
      </PageShell>
    </>
  ),
});

function Discover() {
  const { data } = useSuspenseQuery(topStoriesQuery());
  const { prefs } = usePreferences();
  useArticleCache(data.articles);

  const followed = COUNTRIES.filter((c) => prefs.countries.includes(c.code));

  return (
    <>
      <AppHeader title="Discover" subtitle="Categories, countries and topics" />
      <PageShell>
        <div className="space-y-9">
          {data.stale ? <StaleNotice /> : null}

          <section aria-label="Categories">
            <SectionHeading title="Categories" />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {CATEGORIES.map((c) => (
                <Link
                  key={c.id}
                  to="/category/$category"
                  params={{ category: c.id }}
                  className="card-surface flex items-center justify-between px-4 py-4 text-sm font-semibold hover:bg-accent"
                >
                  {c.label}
                  <Compass className="h-4 w-4 text-muted-foreground" aria-hidden />
                </Link>
              ))}
            </div>
          </section>

          <section aria-label="Trending topics">
            <SectionHeading title="Trending topics" />
            <div className="flex flex-wrap gap-2">
              {TOPICS.map((t) => (
                <TopicChip key={t} label={t} to="/topic/$topic" params={{ topic: t }} />
              ))}
            </div>
          </section>

          <section aria-label="Countries you follow">
            <SectionHeading title={followed.length ? "Your countries" : "Countries"} />
            <div className="flex flex-wrap gap-2">
              {(followed.length ? followed : COUNTRIES.slice(0, 16)).map((c) => (
                <TopicChip key={c.code} label={`${c.flag} ${c.name}`} to="/country/$code" params={{ code: c.code }} />
              ))}
            </div>
          </section>

          <section aria-label="All countries">
            <SectionHeading title="All countries" />
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {COUNTRIES.map((c) => (
                <Link
                  key={c.code}
                  to="/country/$code"
                  params={{ code: c.code }}
                  className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2.5 text-sm font-semibold hover:bg-accent"
                >
                  <span aria-hidden>{c.flag}</span>
                  <span className="truncate">{c.name}</span>
                </Link>
              ))}
            </div>
          </section>

          <section aria-label="Latest across the world">
            <SectionHeading title="Latest worldwide" />
            <StandardGrid articles={data.articles.slice(0, 12)} />
          </section>
        </div>
      </PageShell>
    </>
  );
}
