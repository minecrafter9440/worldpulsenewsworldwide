import { createFileRoute } from "@tanstack/react-router";

import { LegalPage, legalHead } from "@/components/LegalPage";

export const Route = createFileRoute("/editorial-policy")({
  head: () =>
    legalHead(
      "/editorial-policy",
      "Editorial policy",
      "How WorldPulse selects sources, ranks stories and handles corrections.",
    ),
  component: () => (
    <LegalPage
      title="Editorial policy"
      updated="January 2026"
      intro="WorldPulse does not write the news. Our editorial work is source selection, clear attribution and honest ranking."
      sections={[
        {
          heading: "Source selection",
          body: [
            "Every feed on WorldPulse comes from an established newsroom with a public masthead, a corrections process and a track record of original reporting — outlets such as BBC News, Reuters wires, The Guardian, Al Jazeera, AP-carrying regional papers and specialist desks.",
            "Sources are reviewed periodically. A feed is removed if it becomes unreliable, paywalls its headlines misleadingly, or repeatedly publishes unverified claims.",
          ],
        },
        {
          heading: "Ranking",
          body: [
            "Stories are ranked by recency, how many independent newsrooms are covering the same event, and category balance. Personalisation reorders sections around your stated interests; it never hides breaking news.",
            "We cluster duplicate coverage so you can see which other newsrooms are reporting the same story rather than seeing the same headline ten times.",
          ],
        },
        {
          heading: "Attribution",
          body: [
            "Every card and article page names the publisher and links to the original. We never present another newsroom's reporting as our own.",
          ],
        },
        {
          heading: "Corrections",
          body: [
            "Corrections to an article belong to its publisher; we surface the publisher's updated feed as soon as it is available. If WorldPulse itself mislabels or miscategorises a story, tell us via the contact page and we will fix the mapping.",
          ],
        },
      ]}
    />
  ),
});
