import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { AppHeader, PageShell } from "@/components/AppHeader";
import { CompactCard, HeroCard, StandardGrid, TopicChip, useArticleCache } from "@/components/cards";
import { CardListSkeleton, ErrorState, HeroSkeleton, SectionHeading } from "@/components/states";
import { TOPICS } from "@/lib/news/feeds";
import { topStoriesQuery } from "@/lib/news/queries";

export const Route = createFileRoute("/trending")({
  head: () => {
    const url = "https://worldpulsenewsworldwide.lovable.app/trending";
    const title = "Trending now — the stories the world is reading | WorldPulse";
    const description =
      "The fastest-moving stories right now, ranked by how many independent publishers are covering them and how recently they broke.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { property: "og:url", content: url },
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },
  component: TrendingPage,
});

function TrendingPage() {
  const top = useQuery(topStoriesQuery());
  const articles = top.data?.articles ?? [];
  useArticleCache(articles);

  const trending = [...articles].sort((a, b) => b.popularityScore - a.popularityScore);
  const [lead, ...rest] = trending;
  const mostRead = trending.slice(0, 5);

  return (
    <>
      <AppHeader title="Trending" />
      <PageShell>
        <header className="mb-8 border-b-2 border-foreground pb-3">
          <p className="kicker text-[10px] text-muted-foreground">Ranked by coverage &amp; recency</p>
          <h1 className="mt-1 font-display text-3xl font-bold md:text-4xl">Trending now</h1>
        </header>

        {top.isError ? (
          <ErrorState
            title="Trending unavailable"
            body="We couldn't compute trending stories just now. Please try again."
            onRetry={() => void top.refetch()}
          />
        ) : null}

        {top.isLoading ? (
          <>
            <HeroSkeleton />
            <div className="mt-8">
              <CardListSkeleton count={6} />
            </div>
          </>
        ) : null}

        {lead ? (
          <section className="mb-12">
            <HeroCard article={lead} />
          </section>
        ) : null}

        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
          <section>
            <SectionHeading title="Gaining momentum" />
            <StandardGrid articles={rest.slice(0, 12)} />
          </section>

          <aside className="space-y-10">
            {mostRead.length ? (
              <section>
                <SectionHeading title="Most read" />
                <ol className="divide-y divide-border">
                  {mostRead.map((article, i) => (
                    <li key={article.id} className="py-3 first:pt-0">
                      <CompactCard article={article} index={i + 1} />
                    </li>
                  ))}
                </ol>
              </section>
            ) : null}

            <section>
              <SectionHeading title="Trending topics" />
              <div className="flex flex-wrap gap-2">
                {TOPICS.slice(0, 14).map((t) => (
                  <TopicChip key={t} label={t} to="/topic/$topic" params={{ topic: t }} />
                ))}
              </div>
            </section>
          </aside>
        </div>
      </PageShell>
    </>
  );
}
