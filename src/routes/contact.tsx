import { createFileRoute } from "@tanstack/react-router";
import { Mail, MessageSquare, ShieldAlert } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { AppHeader, PageShell } from "@/components/AppHeader";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact WorldPulse — feedback, corrections, publishers" },
      {
        name: "description",
        content: "Reach the WorldPulse team about corrections, publisher feeds, partnerships or product feedback.",
      },
      { property: "og:title", content: "Contact WorldPulse" },
      { property: "og:description", content: "Corrections, publisher requests and product feedback." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://worldpulsenewsworldwide.lovable.app/contact" },
    ],
    links: [{ rel: "canonical", href: "https://worldpulsenewsworldwide.lovable.app/contact" }],
  }),
  component: ContactPage,
});

const REASONS = ["Correction", "Publisher request", "Product feedback", "Partnership"] as const;

function ContactPage() {
  const [reason, setReason] = useState<(typeof REASONS)[number]>("Product feedback");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  return (
    <>
      <AppHeader title="Contact" showBack />
      <PageShell width="reading">
        <p className="kicker text-[10px] text-muted-foreground">Contact</p>
        <h1 className="mt-2 font-display text-3xl font-bold leading-tight md:text-4xl">Talk to the newsroom desk</h1>
        <p className="mt-4 reading-body text-muted-foreground">
          Corrections, feed problems and publisher requests are read first. We reply to everything that needs a reply.
        </p>

        <ul className="mt-8 grid gap-3 sm:grid-cols-3">
          {[
            { icon: ShieldAlert, title: "Corrections", body: "Wrong label or category on a story" },
            { icon: Mail, title: "Publishers", body: "Add, adjust or remove a feed" },
            { icon: MessageSquare, title: "Feedback", body: "Ideas and bug reports" },
          ].map(({ icon: Icon, title, body }) => (
            <li key={title} className="card-surface p-4">
              <Icon className="h-5 w-5 text-muted-foreground" aria-hidden />
              <p className="mt-2 font-semibold">{title}</p>
              <p className="mt-1 text-sm text-muted-foreground">{body}</p>
            </li>
          ))}
        </ul>

        <form
          className="mt-10 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
              toast.error("Enter a valid email address so we can reply");
              return;
            }
            if (message.trim().length < 12) {
              toast.error("Please add a little more detail");
              return;
            }
            try {
              const key = "wp:contact-outbox";
              const list = JSON.parse(localStorage.getItem(key) ?? "[]");
              list.unshift({ reason, email: email.trim(), message: message.trim(), at: new Date().toISOString() });
              localStorage.setItem(key, JSON.stringify(list.slice(0, 20)));
            } catch {
              /* ignore */
            }
            setMessage("");
            toast.success("Message queued — thank you. We'll be in touch.");
          }}
        >
          <fieldset>
            <legend className="kicker text-[10px] text-muted-foreground">Reason</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {REASONS.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setReason(r)}
                  aria-pressed={reason === r}
                  className={
                    reason === r
                      ? "min-h-11 rounded-sm bg-primary px-4 text-sm font-semibold text-primary-foreground"
                      : "min-h-11 rounded-sm border border-border px-4 text-sm font-semibold text-muted-foreground hover:text-foreground"
                  }
                >
                  {r}
                </button>
              ))}
            </div>
          </fieldset>

          <div>
            <label htmlFor="contact-email" className="kicker text-[10px] text-muted-foreground">
              Your email
            </label>
            <input
              id="contact-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-2 min-h-11 w-full rounded-sm border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>

          <div>
            <label htmlFor="contact-message" className="kicker text-[10px] text-muted-foreground">
              Message
            </label>
            <textarea
              id="contact-message"
              rows={6}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="mt-2 w-full rounded-sm border border-input bg-background p-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>

          <button
            type="submit"
            className="min-h-11 w-full rounded-sm bg-primary px-6 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 sm:w-auto"
          >
            Send message
          </button>
        </form>
      </PageShell>
    </>
  );
}
