import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { BellRing } from "lucide-react";
import { useEffect } from "react";

import { AppHeader, PageShell } from "@/components/AppHeader";
import { EmptyState } from "@/components/states";
import { timeAgo } from "@/lib/format";
import { topStoriesQuery } from "@/lib/news/queries";
import { usePreferences, useNotifications } from "@/lib/store";

export const Route = createFileRoute("/notifications")({
  head: () => ({
    meta: [
      { title: "Notifications — WorldPulse" },
      { name: "description", content: "Breaking-news alerts and personalised story notifications from WorldPulse." },
      { property: "og:title", content: "Notifications — WorldPulse" },
      { property: "og:description", content: "Your WorldPulse alerts." },
      { property: "og:type", content: "website" },
      { name: "robots", content: "noindex" },
    ],
    links: [{ rel: "canonical", href: "https://worldpulsenewsworldwide.lovable.app/notifications" }],
  }),
  component: NotificationsPage,
});

function NotificationsPage() {
  const { notifications, push, markAllRead, markRead, clear, hydrated, unread } = useNotifications();
  const { prefs } = usePreferences();
  const top = useQuery(topStoriesQuery());

  // Generate alerts from the live feed according to the user's alert settings.
  useEffect(() => {
    const articles = top.data?.articles;
    if (!articles?.length || !hydrated) return;
    const wanted = articles
      .filter((a) => {
        if (a.isBreaking) return prefs.notifications.breaking;
        if (a.category === "sports") return prefs.notifications.sports;
        if (a.category === "technology") return prefs.notifications.technology;
        if (a.category === "business") return prefs.notifications.business;
        if (a.category === "world") return prefs.notifications.world;
        return false;
      })
      .slice(0, 12)
      .map((a) => ({
        id: `n-${a.id}`,
        type: (a.isBreaking ? "breaking" : a.category === "sports" ? "sports" : "personalized") as
          | "breaking"
          | "sports"
          | "personalized",
        title: a.isBreaking ? "Breaking news" : a.sourceName,
        message: a.title,
        articleId: a.id,
        createdAt: a.publishedAt,
      }));
    if (wanted.length) push(wanted);
  }, [top.data, hydrated, prefs.notifications, push]);

  return (
    <>
      <AppHeader title="Notifications" showBack />
      <PageShell width="reading">
        <header className="mb-6 flex items-end justify-between gap-3 border-b-2 border-foreground pb-3">
          <div>
            <p className="kicker text-[10px] text-muted-foreground">{unread} unread</p>
            <h1 className="mt-1 font-display text-3xl font-bold">Alerts</h1>
          </div>
          {notifications.length ? (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={markAllRead}
                className="min-h-11 rounded-sm border border-border px-3 text-sm font-semibold text-muted-foreground hover:text-foreground"
              >
                Mark all read
              </button>
              <button
                type="button"
                onClick={clear}
                className="min-h-11 rounded-sm border border-border px-3 text-sm font-semibold text-muted-foreground hover:text-foreground"
              >
                Clear
              </button>
            </div>
          ) : null}
        </header>

        {hydrated && !notifications.length ? (
          <EmptyState
            title="No alerts yet"
            body="Breaking-news alerts appear here. Choose which categories you want in Settings."
            icon={<BellRing className="h-6 w-6" aria-hidden />}
            action={
              <Link
                to="/settings"
                className="mt-2 inline-flex min-h-11 items-center rounded-sm bg-primary px-5 text-sm font-semibold text-primary-foreground"
              >
                Alert settings
              </Link>
            }
          />
        ) : null}

        <ul className="divide-y divide-border">
          {notifications.map((n) => (
            <li key={n.id}>
              <Link
                to="/article/$articleId"
                params={{ articleId: n.articleId ?? "" }}
                onClick={() => markRead(n.id)}
                className="flex gap-3 py-4 transition-colors hover:bg-muted/60"
              >
                <span
                  className={
                    n.read ? "mt-2 h-2 w-2 shrink-0 rounded-full bg-border" : "mt-2 h-2 w-2 shrink-0 rounded-full bg-live"
                  }
                  aria-hidden
                />
                <span className="min-w-0">
                  <span className="kicker block text-[10px] text-muted-foreground">
                    {n.title} · {timeAgo(n.createdAt)}
                  </span>
                  <span className="mt-1 block font-display text-base font-semibold leading-snug">{n.message}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </PageShell>
    </>
  );
}
