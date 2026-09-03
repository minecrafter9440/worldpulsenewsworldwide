import { createFileRoute, Link } from "@tanstack/react-router";
import { Bell, Bookmark, Clock, Settings as SettingsIcon, Sliders } from "lucide-react";

import { AppHeader, PageShell } from "@/components/AppHeader";
import { HorizontalCard } from "@/components/cards";
import { SectionHeading } from "@/components/states";
import { CATEGORIES, COUNTRIES } from "@/lib/news/feeds";
import { useBookmarks, useHistory, useNotifications, usePreferences } from "@/lib/store";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Your profile — WorldPulse" },
      { name: "description", content: "Your WorldPulse reading list, history, interests and alert preferences." },
      { property: "og:title", content: "Your profile — WorldPulse" },
      { property: "og:description", content: "Manage your WorldPulse edition." },
      { property: "og:type", content: "website" },
      { name: "robots", content: "noindex" },
    ],
    links: [{ rel: "canonical", href: "https://worldpulsenewsworldwide.lovable.app/profile" }],
  }),
  component: ProfilePage,
});

function Stat({ label, value, to, icon }: { label: string; value: number; to: string; icon: React.ReactNode }) {
  return (
    <Link
      to={to}
      className="flex min-h-24 flex-col justify-between rounded-sm border border-border bg-card p-4 transition-colors hover:border-foreground"
    >
      <span className="text-muted-foreground">{icon}</span>
      <span>
        <span className="block font-display text-2xl font-bold">{value}</span>
        <span className="kicker text-[10px] text-muted-foreground">{label}</span>
      </span>
    </Link>
  );
}

function ProfilePage() {
  const { saved } = useBookmarks();
  const { history } = useHistory();
  const { notifications, unread } = useNotifications();
  const { prefs } = usePreferences();

  const interests = prefs.interests
    .map((id) => CATEGORIES.find((c) => c.id === id)?.label ?? id)
    .filter(Boolean);
  const markets = prefs.countries
    .map((code) => COUNTRIES.find((c) => c.code === code))
    .filter(Boolean) as { code: string; name: string; flag: string }[];

  return (
    <>
      <AppHeader title="Profile" />
      <PageShell>
        <header className="mb-8 border-b-2 border-foreground pb-4">
          <p className="kicker text-[10px] text-muted-foreground">This device</p>
          <h1 className="mt-1 font-display text-3xl font-bold md:text-4xl">Your edition</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            WorldPulse keeps your reading list, history and preferences locally — no account needed.
          </p>
        </header>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Stat label="Saved" value={saved.length} to="/saved" icon={<Bookmark className="h-5 w-5" aria-hidden />} />
          <Stat label="Read" value={history.length} to="/history" icon={<Clock className="h-5 w-5" aria-hidden />} />
          <Stat
            label={unread ? `Alerts · ${unread} new` : "Alerts"}
            value={notifications.length}
            to="/notifications"
            icon={<Bell className="h-5 w-5" aria-hidden />}
          />
          <Stat
            label="Interests"
            value={interests.length}
            to="/settings"
            icon={<Sliders className="h-5 w-5" aria-hidden />}
          />
        </div>

        <section className="mt-10">
          <SectionHeading
            title="Preferences"
            action={
              <Link to="/settings" className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                <SettingsIcon className="h-4 w-4" aria-hidden />
                Edit
              </Link>
            }
          />
          <dl className="grid gap-4 md:grid-cols-3">
            <div className="rounded-sm border border-border bg-card p-4">
              <dt className="kicker text-[10px] text-muted-foreground">Interests</dt>
              <dd className="mt-2 text-sm">{interests.length ? interests.join(", ") : "Following everything"}</dd>
            </div>
            <div className="rounded-sm border border-border bg-card p-4">
              <dt className="kicker text-[10px] text-muted-foreground">Markets</dt>
              <dd className="mt-2 text-sm">
                {markets.length ? markets.map((m) => `${m.flag} ${m.name}`).join(", ") : "Global edition"}
              </dd>
            </div>
            <div className="rounded-sm border border-border bg-card p-4">
              <dt className="kicker text-[10px] text-muted-foreground">Topics</dt>
              <dd className="mt-2 text-sm">{prefs.topics.length ? prefs.topics.join(", ") : "No topics followed"}</dd>
            </div>
          </dl>
        </section>

        {history.length ? (
          <section className="mt-10">
            <SectionHeading
              title="Continue reading"
              action={
                <Link to="/history" className="text-sm font-semibold text-primary">
                  All history
                </Link>
              }
            />
            <div className="space-y-5">
              {history.slice(0, 4).map((entry) => (
                <HorizontalCard key={entry.article.id} article={entry.article} />
              ))}
            </div>
          </section>
        ) : null}
      </PageShell>
    </>
  );
}
