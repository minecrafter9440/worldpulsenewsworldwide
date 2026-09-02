import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { AppHeader, PageShell } from "@/components/AppHeader";
import { HeroCard, StandardGrid, useArticleCache } from "@/components/cards";
import { CardListSkeleton, EmptyState, ErrorState, HeroSkeleton } from "@/components/states";
import { topicQuery } from "@/lib/news/queries";

export const Route = createFileRoute("/topic/$topic")({
  head: ({ params }) => {
    const url = `https://worldpulsenewsworldwide.lovable.app/topic/${params.topic}`;
    const title = `${params.topic} news — WorldPulse`;
    const description = `The latest ${params.topic} coverage gathered from trusted international newsrooms, updated continuously.`;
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
  component: TopicPage,
});

function TopicPage() {
  const { topic } = Route.useParams();
  const query = useQuery(topicQuery(topic));
  useArticleCache(query.data?.articles);
  const articles = query.data?.articles ?? [];
  const [lead, ...rest] = articles;

  return (
    <>
      <AppHeader title={topic} subtitle="Topic" showBack />
      <PageShell>
        <header className="mb-6 border-b-2 border-foreground pb-3">
          <p className="kicker text-[10px] text-muted-foreground">Topic</p>
          <h1 className="mt-1 font-display text-3xl font-bold md:text-4xl">{topic}</h1>
        </header>

        {query.isPending ? (
          <div className="space-y-6">
            <HeroSkeleton />
            <CardListSkeleton count={4} />
          </div>
        ) : null}

        {query.isError ? (
          <ErrorState
            title={`We couldn't load ${topic}`}
            body="The feed for this topic is temporarily unavailable."
            onRetry={() => query.refetch()}
          />
        ) : null}

        {!query.isPending && !query.isError && !articles.length ? (
          <EmptyState title="No stories yet" body={`Nothing has been published on ${topic} in the last cycle.`} />
        ) : null}

        {lead ? (
          <div className="space-y-8">
            <HeroCard article={lead} />
            {rest.length ? <StandardGrid articles={rest} /> : null}
          </div>
        ) : null}
      </PageShell>
    </>
  );
}
