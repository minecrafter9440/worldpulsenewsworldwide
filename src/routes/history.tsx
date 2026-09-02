import { createFileRoute, Link } from "@tanstack/react-router";
import { Clock } from "lucide-react";

import { AppHeader, PageShell } from "@/components/AppHeader";
import { HorizontalCard } from "@/components/cards";
import { EmptyState } from "@/components/states";
import { useHistory } from "@/lib/store";

export const Route = createFileRoute("/history")({
  head: () => ({
    meta: [
      { title: "Reading history — WorldPulse" },
      { name: "description", content: "Stories you have read recently on WorldPulse, stored only on your device." },
      { property: "og:title", content: "Reading history — WorldPulse" },
      { property: "og:description", content: "Your recent WorldPulse reading, kept locally." },
      { property: "og:type", content: "website" },
      { name: "robots", content: "noindex" },
    ],
    links: [{ rel: "canonical", href: "https://worldpulsenewsworldwide.lovable.app/history" }],
  }),
  component: HistoryPage,
});

function HistoryPage() {
  const { history, clear, hydrated } = useHistory();

  return (
    <>
      <AppHeader title="History" showBack />
      <PageShell>
        <header className="mb-6 flex items-end justify-between gap-3 border-b-2 border-foreground pb-3">
          <div>
            <p className="kicker text-[10px] text-muted-foreground">On this device</p>
            <h1 className="mt-1 font-display text-3xl font-bold md:text-4xl">Reading history</h1>
          </div>
          {history.length ? (
            <button
              type="button"
              onClick={clear}
              className="min-h-11 rounded-sm border border-border px-3 text-sm font-semibold text-muted-foreground hover:text-foreground"
            >
              Clear
            </button>
          ) : null}
        </header>

        {hydrated && !history.length ? (
          <EmptyState
            title="No reading history"
            body="Stories you open will appear here. You can turn history off in Settings."
            icon={<Clock className="h-6 w-6" aria-hidden />}
            action={
              <Link
                to="/"
                className="mt-2 inline-flex min-h-11 items-center rounded-sm bg-primary px-5 text-sm font-semibold text-primary-foreground"
              >
                Start reading
              </Link>
            }
          />
        ) : null}

        <div className="space-y-5">
          {history.map((entry) => (
            <HorizontalCard key={entry.article.id} article={entry.article} />
          ))}
        </div>
      </PageShell>
    </>
  );
}
