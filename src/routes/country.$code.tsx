import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";

import { AppHeader, PageShell } from "@/components/AppHeader";
import { HeroCard, StandardGrid, TopicChip, useArticleCache } from "@/components/cards";
import { CardListSkeleton, ErrorState, HeroSkeleton, SectionHeading, StaleNotice } from "@/components/states";
import { COUNTRIES } from "@/lib/news/feeds";
import { feedQuery } from "@/lib/news/queries";
import type { Category } from "@/lib/news/types";

const SECTIONS: { id: Category; label: string }[] = [
  { id: "politics", label: "Politics" },
  { id: "business", label: "Business" },
  { id: "technology", label: "Technology" },
  { id: "sports", label: "Sport" },
];

function country(code: string) {
  return COUNTRIES.find((c) => c.code === code.toLowerCase());
}

export const Route = createFileRoute("/country/$code")({
  beforeLoad: ({ params }) => {
    if (!country(params.code)) throw notFound();
  },
  head: ({ params }) => {
    const c = country(params.code);
    const name = c?.name ?? "Country";
    const title = `${name} news — top stories today | WorldPulse`;
    const description = `Latest ${name} headlines: politics, business, technology and sport, gathered from trusted publishers and updated continuously.`;
    const url = `https://worldpulsenewsworldwide.lovable.app/country/${params.code}`;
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
  component: CountryPage,
});

function CountryPage() {
  const { code } = Route.useParams();
  const c = country(code);
  const feed = useQuery(feedQuery({ country: code.toLowerCase(), limit: 60 }));
  const articles = feed.data?.articles ?? [];
  useArticleCache(articles);

  const [lead, ...rest] = articles;

  return (
    <>
      <AppHeader title={c?.name ?? "Country"} subtitle="Country edition" showBack />
      <PageShell>
        <header className="mb-6 border-b-2 border-foreground pb-3">
          <p className="kicker text-[10px] text-muted-foreground">Country edition</p>
          <h1 className="mt-1 font-display text-3xl font-bold md:text-4xl">
            <span aria-hidden className="mr-2">
              {c?.flag}
            </span>
            {c?.name}
          </h1>
        </header>

        <nav aria-label="Other countries" className="mb-8 flex flex-wrap gap-2">
          {COUNTRIES.slice(0, 12).map((other) => (
            <TopicChip
              key={other.code}
              label={`${other.flag} ${other.name}`}
              to="/country/$code"
              params={{ code: other.code }}
              active={other.code === code.toLowerCase()}
            />
          ))}
        </nav>

        {feed.isError ? (
          <ErrorState
            title="Country news unavailable"
            body="We couldn't reach the publishers for this market. Try again in a moment."
            onRetry={() => void feed.refetch()}
          />
        ) : null}

        {feed.data?.stale ? <StaleNotice /> : null}

        {feed.isLoading ? (
          <>
            <HeroSkeleton />
            <div className="mt-8">
              <CardListSkeleton count={6} />
            </div>
          </>
        ) : null}

        {lead ? (
          <section className="mb-10">
            <HeroCard article={lead} />
          </section>
        ) : null}

        {rest.length ? (
          <section className="mb-12">
            <SectionHeading title="Latest" />
            <StandardGrid articles={rest.slice(0, 9)} />
          </section>
        ) : null}

        {SECTIONS.map((section) => {
          const items = rest.filter((a) => a.category === section.id).slice(0, 6);
          if (!items.length) return null;
          return (
            <section key={section.id} className="mb-12">
              <SectionHeading
                title={section.label}
                action={
                  <Link
                    to="/category/$category"
                    params={{ category: section.id }}
                    className="text-sm font-semibold text-primary"
                  >
                    More
                  </Link>
                }
              />
              <StandardGrid articles={items} />
            </section>
          );
        })}
      </PageShell>
    </>
  );
}
