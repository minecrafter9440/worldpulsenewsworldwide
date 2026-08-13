/**
 * Lightweight string catalogue. UI strings live here (never inline in
 * components) so Sinhala / Tamil / Hindi / Spanish / French / Arabic /
 * Japanese / Chinese catalogues can be added without touching components.
 */

export const SUPPORTED_LOCALES = [
  { code: "en", label: "English", ready: true },
  { code: "si", label: "සිංහල (Sinhala)", ready: false },
  { code: "ta", label: "தமிழ் (Tamil)", ready: false },
  { code: "hi", label: "हिन्दी (Hindi)", ready: false },
  { code: "es", label: "Español", ready: false },
  { code: "fr", label: "Français", ready: false },
  { code: "ar", label: "العربية", ready: false },
  { code: "ja", label: "日本語", ready: false },
  { code: "zh", label: "中文", ready: false },
] as const;

const en = {
  "app.name": "WorldPulse",
  "app.tagline": "Stay informed. Stay connected.",
  "app.purpose": "Everything happening around the world, intelligently organized.",
  "nav.home": "Home",
  "nav.discover": "Discover",
  "nav.sports": "Sports",
  "nav.search": "Search",
  "nav.saved": "Saved",
  "home.breaking": "Breaking",
  "home.latest": "Latest",
  "home.yourNews": "Your News",
  "home.trending": "Trending",
  "home.more": "More stories",
  "common.readFull": "Read full story",
  "common.retry": "Try Again",
  "common.share": "Share",
  "common.save": "Save",
  "common.saved": "Saved",
  "common.sources": "sources",
  "offline.title": "You're offline",
  "offline.body": "Showing your saved and recently cached stories.",
  "empty.saved": "Your saved stories will appear here.",
  "empty.search": "No stories found.",
  "empty.topics": "Follow topics to personalize your feed.",
  "empty.sports": "No live events right now.",
  "error.title": "Something went wrong",
  "error.body": "We couldn't load this section. Other parts of WorldPulse keep working.",
} as const;

export type StringKey = keyof typeof en;

const catalogues: Record<string, Partial<Record<StringKey, string>>> = { en };

export function t(key: StringKey, locale = "en"): string {
  return catalogues[locale]?.[key] ?? en[key];
}
