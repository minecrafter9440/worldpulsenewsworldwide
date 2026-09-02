import { AppHeader, PageShell } from "@/components/AppHeader";

export function LegalPage({
  title,
  updated,
  intro,
  sections,
}: {
  title: string;
  updated: string;
  intro: string;
  sections: { heading: string; body: string[] }[];
}) {
  return (
    <>
      <AppHeader title={title} showBack />
      <PageShell width="reading">
        <article>
          <p className="kicker text-[10px] text-muted-foreground">Last updated {updated}</p>
          <h1 className="mt-2 font-display text-3xl font-bold leading-tight md:text-4xl">{title}</h1>
          <p className="mt-4 reading-body text-muted-foreground">{intro}</p>
          <div className="mt-8 space-y-8">
            {sections.map((s) => (
              <section key={s.heading}>
                <h2 className="font-display text-xl font-bold">{s.heading}</h2>
                {s.body.map((p, i) => (
                  <p key={i} className="mt-3 reading-body text-foreground/85">
                    {p}
                  </p>
                ))}
              </section>
            ))}
          </div>
        </article>
      </PageShell>
    </>
  );
}

export function legalHead(path: string, title: string, description: string) {
  const url = `https://worldpulsenewsworldwide.lovable.app${path}`;
  return {
    meta: [
      { title: `${title} — WorldPulse` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} — WorldPulse` },
      { property: "og:description", content: description },
      { property: "og:type", content: "article" },
      { property: "og:url", content: url },
    ],
    links: [{ rel: "canonical", href: url }],
  };
}
