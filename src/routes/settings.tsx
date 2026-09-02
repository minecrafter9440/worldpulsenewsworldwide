import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";

import { AppHeader, PageShell } from "@/components/AppHeader";
import { TopicChip } from "@/components/cards";
import { CATEGORIES, COUNTRIES, TOPICS } from "@/lib/news/feeds";
import { clearArticleCache, DEFAULT_PREFERENCES, usePreferences } from "@/lib/store";
import type { Category } from "@/lib/news/types";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — WorldPulse" },
      { name: "description", content: "Choose your interests, markets, theme, alerts and reading preferences." },
      { property: "og:title", content: "Settings — WorldPulse" },
      { property: "og:description", content: "Personalise your WorldPulse edition." },
      { property: "og:type", content: "website" },
      { name: "robots", content: "noindex" },
    ],
    links: [{ rel: "canonical", href: "https://worldpulsenewsworldwide.lovable.app/settings" }],
  }),
  component: SettingsPage,
});

function Row({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex min-h-14 cursor-pointer items-center justify-between gap-4 border-b border-border py-3 last:border-0">
      <span className="min-w-0">
        <span className="block text-sm font-semibold">{label}</span>
        {description ? <span className="mt-0.5 block text-xs text-muted-foreground">{description}</span> : null}
      </span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-5 w-5 shrink-0 accent-[var(--color-primary)]"
      />
    </label>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="kicker border-b-2 border-foreground pb-2 text-[10px]">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function SettingsPage() {
  const { prefs, setPrefs, toggleIn } = usePreferences();

  return (
    <>
      <AppHeader title="Settings" showBack />
      <PageShell width="reading">
        <h1 className="font-display text-3xl font-bold md:text-4xl">Settings</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Everything here is stored on this device only. Nothing is sent to a server.
        </p>

        <Section title="Appearance">
          <div className="flex flex-wrap gap-2">
            {(["light", "dark", "system"] as const).map((t) => (
              <TopicChip
                key={t}
                label={t === "system" ? "System" : t === "light" ? "Light" : "Dark"}
                active={prefs.theme === t}
                onClick={() => setPrefs({ theme: t })}
              />
            ))}
          </div>
          <div className="mt-5">
            <label htmlFor="text-scale" className="text-sm font-semibold">
              Article text size
            </label>
            <input
              id="text-scale"
              type="range"
              min={0.9}
              max={1.4}
              step={0.05}
              value={prefs.textScale}
              onChange={(e) => setPrefs({ textScale: Number(e.target.value) })}
              className="mt-3 w-full accent-[var(--color-primary)]"
            />
            <p className="mt-1 text-xs text-muted-foreground">{Math.round(prefs.textScale * 100)}% of default</p>
          </div>
        </Section>

        <Section title="Interests">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <TopicChip
                key={c.id}
                label={c.label}
                active={prefs.interests.includes(c.id as Category)}
                onClick={() => toggleIn("interests", c.id)}
              />
            ))}
          </div>
        </Section>

        <Section title="Markets">
          <div className="flex flex-wrap gap-2">
            {COUNTRIES.slice(0, 20).map((c) => (
              <TopicChip
                key={c.code}
                label={`${c.flag} ${c.name}`}
                active={prefs.countries.includes(c.code)}
                onClick={() => toggleIn("countries", c.code)}
              />
            ))}
          </div>
        </Section>

        <Section title="Followed topics">
          <div className="flex flex-wrap gap-2">
            {TOPICS.map((t) => (
              <TopicChip key={t} label={t} active={prefs.topics.includes(t)} onClick={() => toggleIn("topics", t)} />
            ))}
          </div>
        </Section>

        <Section title="Alerts">
          <Row
            label="Breaking news"
            description="Major developments as they happen"
            checked={prefs.notifications.breaking}
            onChange={(v) => setPrefs({ notifications: { ...prefs.notifications, breaking: v } })}
          />
          <Row
            label="World"
            checked={prefs.notifications.world}
            onChange={(v) => setPrefs({ notifications: { ...prefs.notifications, world: v } })}
          />
          <Row
            label="Sport"
            checked={prefs.notifications.sports}
            onChange={(v) => setPrefs({ notifications: { ...prefs.notifications, sports: v } })}
          />
          <Row
            label="Technology"
            checked={prefs.notifications.technology}
            onChange={(v) => setPrefs({ notifications: { ...prefs.notifications, technology: v } })}
          />
          <Row
            label="Business"
            checked={prefs.notifications.business}
            onChange={(v) => setPrefs({ notifications: { ...prefs.notifications, business: v } })}
          />
          <Row
            label="Daily Brief"
            description="One morning digest"
            checked={prefs.notifications.dailyBriefing}
            onChange={(v) => setPrefs({ notifications: { ...prefs.notifications, dailyBriefing: v } })}
          />
        </Section>

        <Section title="Privacy">
          <Row
            label="Personalised ranking"
            description="Reorder sections around your interests"
            checked={prefs.personalization}
            onChange={(v) => setPrefs({ personalization: v })}
          />
          <Row
            label="Reading history"
            description="Keep a local list of stories you open"
            checked={prefs.historyEnabled}
            onChange={(v) => setPrefs({ historyEnabled: v })}
          />
          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                clearArticleCache();
                toast.success("Offline article cache cleared");
              }}
              className="min-h-11 rounded-sm border border-border px-4 text-sm font-semibold"
            >
              Clear offline cache
            </button>
            <button
              type="button"
              onClick={() => {
                setPrefs({ ...DEFAULT_PREFERENCES, onboarded: true });
                toast.success("Preferences reset to defaults");
              }}
              className="min-h-11 rounded-sm border border-destructive px-4 text-sm font-semibold text-destructive"
            >
              Reset preferences
            </button>
          </div>
        </Section>
      </PageShell>
    </>
  );
}
