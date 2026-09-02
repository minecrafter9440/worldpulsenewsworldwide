import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { AppHeader, PageShell } from "@/components/AppHeader";
import { HeroCard, SportsCard, TopicChip, useArticleCache } from "@/components/cards";
import { CardListSkeleton, EmptyState, ErrorState, HeroSkeleton, SectionHeading } from "@/components/states";
import { SPORTS } from "@/lib/news/feeds";
import { feedQuery } from "@/lib/news/queries";

export const Route = createFileRoute("/sports")({
  head: () => ({
    meta: [
      { title: "Sport — football, cricket, F1 and more | WorldPulse" },
      {
        name: "description",
        content:
          "Live sports headlines from global newsrooms: football, cricket, tennis, Formula 1, basketball and more, updated continuously.",
      },
      { property: "og:title", content: "Sport — WorldPulse" },
      { property: "og:description", content: "Football, cricket, F1, tennis and more from trusted sports desks." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://worldpulsenewsworldwide.lovable.app/sports" },
    ],
    links: [{ rel: "canonical", href: "https://worldpulsenewsworldwide.lovable.app/sports" }],
  }),
  component: SportsPage,
});

function SportsPage() {
  const [sport, setSport] = useState<string | null>(null);
  const query = useQuery(feedQuery({ category: "sports", limit: 60 }));
  useArticleCache(query.data?.articles);

  const all = query.data?.articles ?? [];
  const articles = sport
    ? all.filter((a) => {
        const label = SPORTS.find((s) => s.id === sport)?.label.toLowerCase() ?? sport;
        const text = `${a.title} ${a.subcategory} ${a.tags.join(" ")}`.toLowerCase();
        return text.includes(label) || a.subcategory === sport;
      })
    : all;
  const [lead, ...rest] = articles;

  return (
    <>
      <AppHeader title="Sport" />
      <PageShell>
        <header className="mb-4 border-b-2 border-foreground pb-3">
          <p className="kicker text-[10px] text-muted-foreground">The desk</p>
          <h1 className="mt-1 font-display text-3xl font-bold md:text-4xl">Sport</h1>
        </header>

        <div className="no-scrollbar -mx-4 mb-8 flex gap-2 overflow-x-auto px-4 pb-1">
          <TopicChip label="All sport" active={!sport} onClick={() => setSport(null)} />
          {SPORTS.map((s) => (
            <TopicChip key={s.id} label={s.label} active={sport === s.id} onClick={() => setSport(s.id)} />
          ))}
        </div>

        {query.isPending ? (
          <div className="space-y-6">
            <HeroSkeleton />
            <CardListSkeleton count={4} />
          </div>
        ) : null}

        {query.isError ? (
          <ErrorState title="Sport feed unavailable" onRetry={() => query.refetch()} />
        ) : null}

        {!query.isPending && !query.isError && !articles.length ? (
          <EmptyState
            title="No stories for this sport yet"
            body="Try another sport, or check back after the next fixture."
          />
        ) : null}

        {lead ? (
          <div className="space-y-8">
            <HeroCard article={lead} />
            {rest.length ? (
              <section>
                <SectionHeading title="More from the sports desk" />
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {rest.map((a) => (
                    <SportsCard key={a.id} article={a} />
                  ))}
                </div>
              </section>
            ) : null}
          </div>
        ) : null}
      </PageShell>
    </>
  );
}
