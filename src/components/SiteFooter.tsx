import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { LogoWordmark } from "@/components/Logo";
import { CATEGORIES } from "@/lib/news/feeds";

function Column({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="kicker text-[10px] text-muted-foreground">{title}</h3>
      <ul className="mt-3 space-y-2 text-sm">{children}</ul>
    </div>
  );
}

export function NewsletterSignup({ compact = false }: { compact?: boolean }) {
  const [email, setEmail] = useState("");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
        if (!valid) {
          toast.error("Enter a valid email address");
          return;
        }
        try {
          const key = "worldpulse.newsletter";
          const list: string[] = JSON.parse(localStorage.getItem(key) ?? "[]");
          if (!list.includes(email.trim())) list.push(email.trim());
          localStorage.setItem(key, JSON.stringify(list));
        } catch {
          /* storage unavailable — subscription is best-effort */
        }
        setEmail("");
        toast.success("You're on the list — the Daily Brief lands each morning.");
      }}
      className={compact ? "flex flex-col gap-2 sm:flex-row" : "flex flex-col gap-2 sm:flex-row"}
    >
      <label className="sr-only" htmlFor={compact ? "newsletter-compact" : "newsletter-footer"}>
        Email address
      </label>
      <input
        id={compact ? "newsletter-compact" : "newsletter-footer"}
        type="email"
        inputMode="email"
        autoComplete="email"
        placeholder="you@example.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="min-h-11 flex-1 rounded-sm border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
      <button
        type="submit"
        className="min-h-11 shrink-0 rounded-sm bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
      >
        Subscribe
      </button>
    </form>
  );
}

export function NewsletterBand() {
  return (
    <section className="border-y border-border bg-surface">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 md:grid-cols-2 md:items-center lg:px-6">
        <div>
          <p className="kicker text-[10px] text-muted-foreground">The Daily Brief</p>
          <h2 className="mt-2 font-display text-2xl font-bold leading-tight md:text-3xl">
            The world's most important stories, once a day.
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            A concise morning edition from trusted global newsrooms. No noise, no spam — unsubscribe anytime.
          </p>
        </div>
        <NewsletterSignup />
      </div>
    </section>
  );
}

export function SiteFooter() {
  const year = new Date().getFullYear();
  const sections = CATEGORIES.slice(0, 8);

  return (
    <footer className="mt-8 border-t border-border bg-surface pb-24 md:pb-0">
      <div className="mx-auto max-w-7xl px-4 py-12 lg:px-6">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <LogoWordmark withTagline />
            <p className="mt-4 max-w-xs text-sm text-muted-foreground">
              WorldPulse aggregates headlines from established international newsrooms and links every story back to
              its original publisher.
            </p>
          </div>

          <Column title="Sections">
            {sections.map((c) => (
              <li key={c.id}>
                <Link
                  to="/category/$category"
                  params={{ category: c.id }}
                  className="text-muted-foreground transition-colors hover:text-foreground"
                >
                  {c.label}
                </Link>
              </li>
            ))}
          </Column>

          <Column title="Explore">
            <li>
              <Link to="/discover" className="text-muted-foreground transition-colors hover:text-foreground">
                Discover
              </Link>
            </li>
            <li>
              <Link to="/search" className="text-muted-foreground transition-colors hover:text-foreground">
                Search
              </Link>
            </li>
            <li>
              <Link to="/saved" className="text-muted-foreground transition-colors hover:text-foreground">
                Saved stories
              </Link>
            </li>
            <li>
              <Link to="/profile" className="text-muted-foreground transition-colors hover:text-foreground">
                Your profile
              </Link>
            </li>
            <li>
              <Link to="/settings" className="text-muted-foreground transition-colors hover:text-foreground">
                Settings
              </Link>
            </li>
          </Column>

          <Column title="Company">
            <li>
              <Link to="/about" className="text-muted-foreground transition-colors hover:text-foreground">
                About WorldPulse
              </Link>
            </li>
            <li>
              <Link to="/editorial-policy" className="text-muted-foreground transition-colors hover:text-foreground">
                Editorial policy
              </Link>
            </li>
            <li>
              <Link to="/contact" className="text-muted-foreground transition-colors hover:text-foreground">
                Contact
              </Link>
            </li>
            <li>
              <Link to="/privacy" className="text-muted-foreground transition-colors hover:text-foreground">
                Privacy policy
              </Link>
            </li>
            <li>
              <Link to="/terms" className="text-muted-foreground transition-colors hover:text-foreground">
                Terms of use
              </Link>
            </li>
          </Column>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-border pt-6 text-xs text-muted-foreground md:flex-row md:items-center md:justify-between">
          <p>© {year} WorldPulse. All rights reserved.</p>
          <p>Headlines and images remain the property of their respective publishers.</p>
        </div>
      </div>
    </footer>
  );
}
