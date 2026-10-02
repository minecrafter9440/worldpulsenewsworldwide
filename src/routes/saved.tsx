import { createFileRoute, Link } from "@tanstack/react-router";
import { Bookmark, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { AppHeader, PageShell } from "@/components/AppHeader";
import { ArticleImage } from "@/components/ArticleImage";
import { EmptyState } from "@/components/states";
import { useSavedArticles } from "@/lib/saved";

export const Route = createFileRoute("/saved")({
  head: () => ({
    meta: [
      { title: "Saved stories — GlobalNow" },
      { name: "description", content: "Your GlobalNow reading list, synced to your account." },
      { property: "og:title", content: "Saved stories — GlobalNow" },
      { property: "og:description", content: "Your personal GlobalNow reading list." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: SavedPage,
});

function SavedPage() {
  const { user, ready, rows, loading, remove } = useSavedArticles();

  return (
    <>
      <AppHeader title="Saved" />
      <PageShell width="reading">
        <header className="mb-6 border-b-2 border-foreground pb-3">
          <p className="kicker text-[10px] text-muted-foreground">Reading list</p>
          <h1 className="mt-1 font-display text-3xl font-bold md:text-4xl">Saved stories</h1>
          {user ? (
            <p className="mt-2 text-sm text-muted-foreground">
              {rows.length} {rows.length === 1 ? "story" : "stories"} synced to your account
            </p>
          ) : null}
        </header>

        {ready && !user ? (
          <EmptyState
            title="Sign in to keep a reading list"
            body="Save stories on any device and pick them up anywhere. Reading GlobalNow never requires an account."
            icon={<Bookmark className="h-6 w-6" aria-hidden />}
            action={
              <Link to="/auth" className="mt-2 inline-flex min-h-11 items-center rounded-sm bg-primary px-5 text-sm font-semibold text-primary-foreground">
                Sign in
              </Link>
            }
          />
        ) : null}

        {user && !loading && !rows.length ? (
          <EmptyState
            title="Nothing saved yet"
            body="Tap the bookmark icon on any story to keep it here."
            icon={<Bookmark className="h-6 w-6" aria-hidden />}
          />
        ) : null}

        <ul className="divide-y divide-border">
          {rows.map((r) => (
            <li key={r.id} className="flex gap-4 py-4">
              <a href={r.url} target="_blank" rel="noopener noreferrer" className="flex min-w-0 flex-1 gap-4">
                <div className="h-20 w-28 shrink-0 overflow-hidden bg-muted">
                  <ArticleImage imageUrl={r.image_url ?? ""} title={r.title} className="h-full w-full object-cover" />
                </div>
                <div className="min-w-0">
                  <p className="kicker text-[10px] text-muted-foreground">{r.source_name}</p>
                  <h2 className="mt-1 line-clamp-3 font-display text-base font-semibold leading-snug">{r.title}</h2>
                </div>
              </a>
              <button
                type="button"
                aria-label={`Remove “${r.title}” from saved`}
                onClick={() => remove.mutate(r.article_key, { onSuccess: () => toast.success("Removed from Saved") })}
                className="h-9 w-9 shrink-0 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <Trash2 className="mx-auto h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      </PageShell>
    </>
  );
}
