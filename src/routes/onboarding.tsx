import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Bell, Check, Globe2, Trophy } from "lucide-react";
import { useState } from "react";

import { LogoMark } from "@/components/Logo";
import { CATEGORIES, COUNTRIES, SPORTS } from "@/lib/news/feeds";
import { usePreferences } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/onboarding")({
  head: () => ({
    meta: [
      { title: "Set up WorldPulse — pick your interests" },
      { name: "description", content: "Choose interests, countries and sports so WorldPulse can organize world news around you." },
      { property: "og:title", content: "Set up WorldPulse" },
      { property: "og:description", content: "Choose interests, countries and sports to personalize your global news feed." },
    ],
  }),
  component: Onboarding,
});

const INTEREST_IDS = CATEGORIES.map((c) => c.id);

function Onboarding() {
  const { prefs, setPrefs, toggleIn } = usePreferences();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [countryQuery, setCountryQuery] = useState("");

  const finish = () => {
    setPrefs({ onboarded: true });
    void navigate({ to: "/" });
  };

  const steps = [
    {
      title: "World News",
      body: "Everything happening around the world, intelligently organized in one app.",
      content: (
        <div className="flex flex-col items-center gap-4 py-8">
          <LogoMark className="h-20 w-20" />
          <p className="max-w-xs text-center text-sm text-muted-foreground">
            Real stories from BBC, The Guardian, Al Jazeera, ESPN, NPR and more — with each publisher's own imagery
            and a link back to the original article.
          </p>
        </div>
      ),
    },
    {
      title: "Choose your interests",
      body: "We'll rank stories you care about higher.",
      content: (
        <div className="flex flex-wrap gap-2">
          {INTEREST_IDS.map((id) => {
            const active = prefs.interests.includes(id);
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => toggleIn("interests", id)}
                className={cn(
                  "rounded-full border px-4 py-2.5 text-sm font-semibold",
                  active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card",
                )}
              >
                {CATEGORIES.find((c) => c.id === id)?.label}
              </button>
            );
          })}
        </div>
      ),
    },
    {
      title: "Choose countries",
      body: "Follow local desks anywhere in the world.",
      content: (
        <div className="space-y-3">
          <input
            value={countryQuery}
            onChange={(e) => setCountryQuery(e.target.value)}
            placeholder="Search countries"
            aria-label="Search countries"
            className="w-full rounded-xl border border-input bg-card px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
          <div className="grid max-h-72 grid-cols-2 gap-2 overflow-y-auto">
            {COUNTRIES.filter((c) => c.name.toLowerCase().includes(countryQuery.toLowerCase())).map((c) => {
              const active = prefs.countries.includes(c.code);
              return (
                <button
                  key={c.code}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleIn("countries", c.code)}
                  className={cn(
                    "flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-sm font-semibold",
                    active ? "border-primary bg-accent" : "border-border bg-card",
                  )}
                >
                  <span aria-hidden>{c.flag}</span>
                  <span className="truncate">{c.name}</span>
                  {active ? <Check className="ml-auto h-4 w-4 text-primary" /> : null}
                </button>
              );
            })}
          </div>
        </div>
      ),
    },
    {
      title: "Choose sports",
      body: "Your sports feed follows these first.",
      content: (
        <div className="flex flex-wrap gap-2">
          {SPORTS.map((s) => {
            const active = prefs.sports.includes(s.id);
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={active}
                onClick={() => toggleIn("sports", s.id)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-semibold",
                  active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card",
                )}
              >
                <Trophy className="h-4 w-4" aria-hidden /> {s.label}
              </button>
            );
          })}
        </div>
      ),
    },
    {
      title: "Notifications",
      body: "Choose what deserves an alert. You can change this any time in Settings.",
      content: (
        <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
          {(
            [
              ["breaking", "Breaking news"],
              ["sports", "Sports"],
              ["world", "World"],
              ["technology", "Technology"],
              ["dailyBriefing", "Daily briefing"],
            ] as const
          ).map(([key, label]) => (
            <li key={key} className="flex items-center justify-between px-4 py-3">
              <span className="flex items-center gap-2 text-sm font-semibold">
                <Bell className="h-4 w-4 text-muted-foreground" aria-hidden /> {label}
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={prefs.notifications[key]}
                aria-label={label}
                onClick={() =>
                  setPrefs({ notifications: { ...prefs.notifications, [key]: !prefs.notifications[key] } })
                }
                className={cn(
                  "relative h-6 w-11 rounded-full transition-colors",
                  prefs.notifications[key] ? "bg-primary" : "bg-muted",
                )}
              >
                <span
                  className={cn(
                    "absolute top-0.5 h-5 w-5 rounded-full bg-card transition-transform",
                    prefs.notifications[key] ? "translate-x-[22px]" : "translate-x-0.5",
                  )}
                />
              </button>
            </li>
          ))}
        </ul>
      ),
    },
    {
      title: "Your WorldPulse is ready.",
      body: "Stay informed. Stay connected.",
      content: (
        <div className="flex flex-col items-center gap-3 py-10">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Check className="h-8 w-8" />
          </div>
          <p className="text-sm text-muted-foreground">
            {prefs.interests.length} interests · {prefs.countries.length} countries · {prefs.sports.length} sports
          </p>
        </div>
      ),
    },
  ];

  const current = steps[step]!;
  const last = step === steps.length - 1;

  return (
    <main className="mx-auto flex min-h-screen max-w-lg flex-col px-5 pb-10 pt-8 safe-top">
      <div className="mb-6 flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">
          <Globe2 className="h-4 w-4" aria-hidden /> WorldPulse
        </span>
        <button type="button" onClick={finish} className="text-sm font-semibold text-muted-foreground">
          Skip
        </button>
      </div>

      <div className="mb-6 flex gap-1.5" aria-hidden>
        {steps.map((_, i) => (
          <span
            key={i}
            className={cn("h-1 flex-1 rounded-full", i <= step ? "bg-primary" : "bg-muted")}
          />
        ))}
      </div>

      <h1 className="font-display text-2xl font-extrabold tracking-tight">{current.title}</h1>
      <p className="mt-1.5 text-sm text-muted-foreground">{current.body}</p>

      <div className="mt-6 flex-1">{current.content}</div>

      <div className="mt-8 flex items-center gap-3">
        {step > 0 ? (
          <button
            type="button"
            onClick={() => setStep((s) => s - 1)}
            className="rounded-full border border-border px-5 py-3 text-sm font-semibold"
          >
            Back
          </button>
        ) : null}
        <button
          type="button"
          onClick={() => (last ? finish() : setStep((s) => s + 1))}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-primary px-5 py-3.5 text-sm font-bold text-primary-foreground"
        >
          {last ? "Start reading" : "Continue"} <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </main>
  );
}
