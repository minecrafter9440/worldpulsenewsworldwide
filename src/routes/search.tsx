import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Search as SearchIcon, X } from "lucide-react";
import { useEffect, useState } from "react";

import { AppHeader, PageShell } from "@/components/AppHeader";
import { StandardGrid, TopicChip, useArticleCache } from "@/components/cards";
import { CardListSkeleton, EmptyState, ErrorState } from "@/components/states";
import { TOPICS } from "@/lib/news/feeds";
import { searchQuery } from "@/lib/news/queries";

export const Route = createFileRoute("/search")({
  head: () => ({
    meta: [
      { title: "Search the world's news — WorldPulse" },
      {
        name: "description",
        content: "Search headlines from trusted global newsrooms by keyword, country, topic or publisher.",
      },
      { property: "og:title", content: "Search the world's news — WorldPulse" },
      { property: "og:description", content: "Find stories across world, business, technology and sport." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://worldpulsenewsworldwide.lovable.app/search" },
    ],
    links: [{ rel: "canonical", href: "https://worldpulsenewsworldwide.lovable.app/search" }],
  }),
  component: SearchPage,
});

const RECENT_KEY = "wp:recent-searches";

function SearchPage() {
  const [input, setInput] = useState("");
  const [term, setTerm] = useState("");
  const [recent, setRecent] = useState<string[]>([]);

  useEffect(() => {
    try {
      setRecent(JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]"));
    } catch {
      setRecent([]);
    }
  }, []);

  useEffect(() => {
    const id = setTimeout(() => setTerm(input.trim()), 350);
    return () => clearTimeout(id);
  }, [input]);

  const remember = (q: string) => {
    const next = [q, ...recent.filter((r) => r !== q)].slice(0, 8);
    setRecent(next);
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  };

  const query = useQuery(searchQuery(term));
  useArticleCache(query.data?.articles);
  const articles = query.data?.articles ?? [];

  return (
    <>
      <AppHeader title="Search" showBack />
      <PageShell>
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            const q = input.trim();
            if (q.length > 1) {
              setTerm(q);
              remember(q);
            }
          }}
          className="flex items-center gap-2 border-b-2 border-foreground pb-2"
        >
          <SearchIcon className="h-5 w-5 text-muted-foreground" aria-hidden />
          <label className="sr-only" htmlFor="search-input">
            Search news
          </label>
          <input
            id="search-input"
            autoFocus
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Search stories, topics, publishers…"
            className="min-h-11 flex-1 bg-transparent font-display text-lg text-foreground placeholder:font-sans placeholder:text-base placeholder:text-muted-foreground focus:outline-none"
          />
          {input ? (
            <button type="button" onClick={() => setInput("")} aria-label="Clear search" className="p-2">
              <X className="h-4 w-4 text-muted-foreground" />
            </button>
          ) : null}
        </form>

        {recent.length && !term ? (
          <section className="mt-6">
            <h2 className="kicker text-[10px] text-muted-foreground">Recent searches</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {recent.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setInput(r)}
                  className="rounded-sm border border-border px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground"
                >
                  {r}
                </button>
              ))}
            </div>
          </section>
        ) : null}

        {!term ? (
          <section className="mt-8">
            <h2 className="kicker text-[10px] text-muted-foreground">Trending topics</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {TOPICS.map((t) => (
                <TopicChip key={t} label={t} to="/topic/$topic" params={{ topic: t }} />
              ))}
            </div>
          </section>
        ) : null}

        <div className="mt-8">
          {term && query.isPending ? <CardListSkeleton count={6} /> : null}
          {query.isError ? (
            <ErrorState title="Search unavailable" body="We couldn't reach the news index." onRetry={() => query.refetch()} />
          ) : null}
          {term && !query.isPending && !articles.length ? (
            <EmptyState title={`No results for “${term}”`} body="Try a broader keyword or pick a trending topic." />
          ) : null}
          {articles.length ? (
            <>
              <p className="mb-4 text-sm text-muted-foreground">
                {articles.length} stories for “{term}”
              </p>
              <StandardGrid articles={articles} />
            </>
          ) : null}
        </div>
      </PageShell>
    </>
  );
}
