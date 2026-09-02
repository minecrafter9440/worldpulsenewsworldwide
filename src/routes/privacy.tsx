import { createFileRoute } from "@tanstack/react-router";

import { LegalPage, legalHead } from "@/components/LegalPage";

export const Route = createFileRoute("/privacy")({
  head: () =>
    legalHead("/privacy", "Privacy policy", "How WorldPulse handles your data: local-only preferences, no ad tracking."),
  component: () => (
    <LegalPage
      title="Privacy policy"
      updated="January 2026"
      intro="WorldPulse is built to be read, not to profile you. Your reading preferences, saved stories and history stay on your own device."
      sections={[
        {
          heading: "What we store",
          body: [
            "Your interests, country selections, theme, saved articles, reading history and notification settings are written to your browser's local storage. They are not transmitted to us and are not linked to an identity.",
            "Clearing your browser data, or using the reset control in Settings, permanently removes this information.",
          ],
        },
        {
          heading: "What we do not do",
          body: [
            "We do not sell data, run behavioural advertising networks, or build cross-site advertising profiles.",
            "We do not require an account to read WorldPulse.",
          ],
        },
        {
          heading: "Third-party content",
          body: [
            "Headlines, summaries and images are fetched from publisher feeds. When you open a story on the publisher's own site, that publisher's privacy policy applies to your visit.",
            "Images are requested with a no-referrer policy so publishers do not receive your browsing origin.",
          ],
        },
        {
          heading: "Contact",
          body: ["Privacy questions can be sent through the contact page and we will respond as quickly as we can."],
        },
      ]}
    />
  ),
});
