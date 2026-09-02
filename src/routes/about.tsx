import { createFileRoute, Link } from "@tanstack/react-router";

import { AppHeader, PageShell } from "@/components/AppHeader";
import { NewsletterSignup } from "@/components/SiteFooter";
import { FEEDS } from "@/lib/news/feeds";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About WorldPulse — global news, in focus" },
      {
        name: "description",
        content:
          "WorldPulse aggregates headlines from established international newsrooms, clusters duplicate coverage and links every story to its publisher.",
      },
      { property: "og:title", content: "About WorldPulse" },
      { property: "og:description", content: "Who we are, which newsrooms we index, and how the platform works." },
      { property: "og:type", content: "article" },
      { property: "og:url", content: "https://worldpulsenewsworldwide.lovable.app/about" },
    ],
    links: [{ rel: "canonical", href: "https://worldpulsenewsworldwide.lovable.app/about" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "NewsMediaOrganization",
          name: "WorldPulse",
          url: "https://worldpulsenewsworldwide.lovable.app",
          slogan: "The World. In Focus.",
          description: "A global news aggregator indexing established international newsrooms.",
        }),
      },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  const publishers = Array.from(new Set(FEEDS.map((f) => f.sourceName))).sort();
  const countries = new Set(FEEDS.map((f) => f.country)).size;

  return (
    <>
      <AppHeader title="About" showBack />
      <PageShell width="reading">
        <p className="kicker text-[10px] text-muted-foreground">About us</p>
        <h1 className="mt-2 font-display text-3xl font-bold leading-tight md:text-5xl">The World. In Focus.</h1>
        <p className="mt-5 reading-body text-muted-foreground">
          WorldPulse is a reader-first global news platform. We continuously index the public feeds of established
          international newsrooms, group duplicate coverage into single stories, and put the publisher's name on every
          headline. There is no algorithmic outrage engine and no advertising profile behind it.
        </p>

        <dl className="mt-8 grid grid-cols-3 gap-3 border-y border-border py-6 text-center">
          <div>
            <dt className="kicker text-[10px] text-muted-foreground">Publishers</dt>
            <dd className="mt-1 font-display text-2xl font-bold">{publishers.length}</dd>
          </div>
          <div>
            <dt className="kicker text-[10px] text-muted-foreground">Markets</dt>
            <dd className="mt-1 font-display text-2xl font-bold">{countries}</dd>
          </div>
          <div>
            <dt className="kicker text-[10px] text-muted-foreground">Refresh</dt>
            <dd className="mt-1 font-display text-2xl font-bold">5 min</dd>
          </div>
        </dl>

        <section className="mt-8">
          <h2 className="font-display text-xl font-bold">How it works</h2>
          <ol className="mt-3 space-y-3 reading-body text-foreground/85">
            <li>
              <strong>Collect.</strong> Publisher feeds and Google News indexes are fetched on the server, normalised
              into a single article model, and cached so the site stays fast and resilient.
            </li>
            <li>
              <strong>Cluster.</strong> Stories covering the same event are grouped, so a major development shows you
              which other newsrooms are on it instead of repeating itself.
            </li>
            <li>
              <strong>Rank.</strong> Recency, breadth of coverage and your chosen interests decide order. Breaking news
              is never demoted by personalisation.
            </li>
            <li>
              <strong>Attribute.</strong> Every card links back to the original publisher, where the full article is
              read.
            </li>
          </ol>
          <p className="mt-4 text-sm text-muted-foreground">
            Read our{" "}
            <Link to="/editorial-policy" className="font-semibold text-foreground underline">
              editorial policy
            </Link>{" "}
            for source-selection and corrections detail.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="font-display text-xl font-bold">Newsrooms we index</h2>
          <p className="mt-2 flex flex-wrap gap-x-2 gap-y-1 text-sm text-muted-foreground">
            {publishers.map((p) => (
              <span key={p} className="after:ml-2 after:text-border after:content-['·'] last:after:content-none">
                {p}
              </span>
            ))}
          </p>
        </section>

        <section className="mt-10 border-t border-border pt-8">
          <h2 className="font-display text-xl font-bold">Get the Daily Brief</h2>
          <p className="mt-2 text-sm text-muted-foreground">One concise morning edition. Unsubscribe anytime.</p>
          <div className="mt-4">
            <NewsletterSignup compact />
          </div>
        </section>
      </PageShell>
    </>
  );
}
