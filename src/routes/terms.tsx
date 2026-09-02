import { createFileRoute } from "@tanstack/react-router";

import { LegalPage, legalHead } from "@/components/LegalPage";

export const Route = createFileRoute("/terms")({
  head: () => legalHead("/terms", "Terms of use", "The terms that apply when you read and share news on WorldPulse."),
  component: () => (
    <LegalPage
      title="Terms of use"
      updated="January 2026"
      intro="By using WorldPulse you agree to these terms. They exist to keep the service fair for readers and respectful of the publishers whose journalism we link to."
      sections={[
        {
          heading: "The service",
          body: [
            "WorldPulse is a news aggregator. We index publicly available feeds from established newsrooms, present headlines and short summaries, and link each story to its original publisher.",
            "We provide the service as-is. Feeds can be delayed, incomplete or temporarily unavailable.",
          ],
        },
        {
          heading: "Publisher rights",
          body: [
            "Headlines, summaries and images remain the property of the publishers that produced them. Full articles are always read on the publisher's own site.",
            "Publishers who wish to change how their feed appears on WorldPulse can contact us and we will act on reasonable requests.",
          ],
        },
        {
          heading: "Acceptable use",
          body: [
            "Do not scrape, resell or systematically republish WorldPulse output, and do not attempt to disrupt the service for other readers.",
          ],
        },
        {
          heading: "Liability",
          body: [
            "WorldPulse is not responsible for the accuracy of third-party reporting. Editorial responsibility for each article rests with the publisher named on the story.",
          ],
        },
      ]}
    />
  ),
});
