import { createFileRoute, Link } from "@tanstack/react-router";
import { Bookmark } from "lucide-react";

import { AppHeader, PageShell } from "@/components/AppHeader";
import { HorizontalCard } from "@/components/cards";
import { EmptyState } from "@/components/states";
import { useBookmarks } from "@/lib/store";

export const Route = createFileRoute("/saved")({
  head: () => ({
    meta: [
      { title: "Saved stories — WorldPulse" },
      { name: "description", content: "Your reading list: stories you saved on WorldPulse, available offline." },
      { property: "og:title", content: "Saved stories — WorldPulse" },
      { property: "og:description", content: "Your personal WorldPulse reading list." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://worldpulsenewsworldwide.lovable.app/saved" },
      { name: "robots", content: "noindex" },
    ],
    links: [{ rel: "canonical", href: "https://worldpulsenewsworldwide.lovable.app/saved" }],
  }),
  component: SavedPage,
});

function SavedPage() {
  const { saved, hydrated } = useBookmarks();

  return (
    <>
      <AppHeader title="Saved" />
      <PageShell>
        <header className="mb-6 border-b-2 border-foreground pb-3">
          <p className="kicker text-[10px] text-muted-foreground">Reading list</p>
          <h1 className="mt-1 font-display text-3xl font-bold md:text-4xl">Saved stories</h1>
          {hydrated ? (
            <p className="mt-2 text-sm text-muted-foreground">
              {saved.length} {saved.length === 1 ? "story" : "stories"} kept on this device
            </p>
          ) : null}
        </header>

        {hydrated && !saved.length ? (
          <EmptyState
            title="Nothing saved yet"
            body="Tap the bookmark icon on any story to keep it here for later — it stays available offline."
            icon={<Bookmark className="h-6 w-6" aria-hidden />}
            action={
              <Link
                to="/"
                className="mt-2 inline-flex min-h-11 items-center rounded-sm bg-primary px-5 text-sm font-semibold text-primary-foreground"
              >
                Browse today's news
              </Link>
            }
          />
        ) : null}

        <div className="space-y-5">
          {saved.map((entry) => (
            <HorizontalCard key={entry.article.id} article={entry.article} />
          ))}
        </div>
      </PageShell>
    </>
  );
}
