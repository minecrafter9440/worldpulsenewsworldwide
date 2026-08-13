import type { Category } from "./types";

export interface FeedSource {
  id: string;
  url: string;
  sourceName: string;
  category: Category;
  country: string; // ISO-2 or "global"
  language: string;
  subcategory?: string;
}

export const CATEGORIES: { id: Category; label: string }[] = [
  { id: "world", label: "World" },
  { id: "local", label: "Local" },
  { id: "politics", label: "Politics" },
  { id: "business", label: "Business" },
  { id: "technology", label: "Technology" },
  { id: "science", label: "Science" },
  { id: "health", label: "Health" },
  { id: "sports", label: "Sports" },
  { id: "entertainment", label: "Entertainment" },
  { id: "lifestyle", label: "Lifestyle" },
  { id: "environment", label: "Environment" },
  { id: "gaming", label: "Gaming" },
];

export const FEEDS: FeedSource[] = [
  // ---- World / general
  { id: "bbc-world", url: "https://feeds.bbci.co.uk/news/world/rss.xml", sourceName: "BBC News", category: "world", country: "global", language: "en" },
  { id: "aljazeera", url: "https://www.aljazeera.com/xml/rss/all.xml", sourceName: "Al Jazeera", category: "world", country: "global", language: "en" },
  { id: "guardian-world", url: "https://www.theguardian.com/world/rss", sourceName: "The Guardian", category: "world", country: "global", language: "en" },
  { id: "npr-news", url: "https://feeds.npr.org/1001/rss.xml", sourceName: "NPR", category: "world", country: "us", language: "en" },
  { id: "dw-all", url: "https://rss.dw.com/rdf/rss-en-all", sourceName: "Deutsche Welle", category: "world", country: "de", language: "en" },
  { id: "france24", url: "https://www.france24.com/en/rss", sourceName: "France 24", category: "world", country: "fr", language: "en" },

  // ---- Politics
  { id: "bbc-politics", url: "https://feeds.bbci.co.uk/news/politics/rss.xml", sourceName: "BBC News", category: "politics", country: "gb", language: "en" },
  { id: "guardian-politics", url: "https://www.theguardian.com/politics/rss", sourceName: "The Guardian", category: "politics", country: "gb", language: "en" },

  // ---- Business
  { id: "bbc-business", url: "https://feeds.bbci.co.uk/news/business/rss.xml", sourceName: "BBC News", category: "business", country: "global", language: "en" },
  { id: "guardian-business", url: "https://www.theguardian.com/uk/business/rss", sourceName: "The Guardian", category: "business", country: "global", language: "en" },
  { id: "cnbc-business", url: "https://www.cnbc.com/id/10001147/device/rss/rss.html", sourceName: "CNBC", category: "business", country: "us", language: "en" },

  // ---- Technology
  { id: "bbc-tech", url: "https://feeds.bbci.co.uk/news/technology/rss.xml", sourceName: "BBC News", category: "technology", country: "global", language: "en" },
  { id: "verge", url: "https://www.theverge.com/rss/index.xml", sourceName: "The Verge", category: "technology", country: "us", language: "en" },
  { id: "arstechnica", url: "https://feeds.arstechnica.com/arstechnica/index", sourceName: "Ars Technica", category: "technology", country: "us", language: "en" },
  { id: "techcrunch", url: "https://techcrunch.com/feed/", sourceName: "TechCrunch", category: "technology", country: "us", language: "en" },
  { id: "engadget", url: "https://www.engadget.com/rss.xml", sourceName: "Engadget", category: "technology", country: "us", language: "en" },

  // ---- Science / environment / health
  { id: "bbc-science", url: "https://feeds.bbci.co.uk/news/science_and_environment/rss.xml", sourceName: "BBC News", category: "science", country: "global", language: "en" },
  { id: "guardian-science", url: "https://www.theguardian.com/science/rss", sourceName: "The Guardian", category: "science", country: "global", language: "en" },
  { id: "guardian-env", url: "https://www.theguardian.com/environment/rss", sourceName: "The Guardian", category: "environment", country: "global", language: "en" },
  { id: "bbc-health", url: "https://feeds.bbci.co.uk/news/health/rss.xml", sourceName: "BBC News", category: "health", country: "global", language: "en" },
  { id: "guardian-health", url: "https://www.theguardian.com/society/health/rss", sourceName: "The Guardian", category: "health", country: "global", language: "en" },

  // ---- Sports
  { id: "bbc-sport", url: "https://feeds.bbci.co.uk/sport/rss.xml", sourceName: "BBC Sport", category: "sports", country: "global", language: "en" },
  { id: "espn", url: "https://www.espn.com/espn/rss/news", sourceName: "ESPN", category: "sports", country: "us", language: "en", subcategory: "general" },
  { id: "guardian-football", url: "https://www.theguardian.com/football/rss", sourceName: "The Guardian", category: "sports", country: "global", language: "en", subcategory: "football" },
  { id: "bbc-football", url: "https://feeds.bbci.co.uk/sport/football/rss.xml", sourceName: "BBC Sport", category: "sports", country: "global", language: "en", subcategory: "football" },
  { id: "bbc-cricket", url: "https://feeds.bbci.co.uk/sport/cricket/rss.xml", sourceName: "BBC Sport", category: "sports", country: "global", language: "en", subcategory: "cricket" },
  { id: "cricinfo", url: "https://www.espncricinfo.com/rss/content/story/feeds/0.xml", sourceName: "ESPNcricinfo", category: "sports", country: "global", language: "en", subcategory: "cricket" },
  { id: "bbc-tennis", url: "https://feeds.bbci.co.uk/sport/tennis/rss.xml", sourceName: "BBC Sport", category: "sports", country: "global", language: "en", subcategory: "tennis" },
  { id: "bbc-f1", url: "https://feeds.bbci.co.uk/sport/formula1/rss.xml", sourceName: "BBC Sport", category: "sports", country: "global", language: "en", subcategory: "formula1" },
  { id: "bbc-rugby", url: "https://feeds.bbci.co.uk/sport/rugby-union/rss.xml", sourceName: "BBC Sport", category: "sports", country: "global", language: "en", subcategory: "rugby" },
  { id: "bbc-golf", url: "https://feeds.bbci.co.uk/sport/golf/rss.xml", sourceName: "BBC Sport", category: "sports", country: "global", language: "en", subcategory: "golf" },
  { id: "bbc-boxing", url: "https://feeds.bbci.co.uk/sport/boxing/rss.xml", sourceName: "BBC Sport", category: "sports", country: "global", language: "en", subcategory: "boxing" },
  { id: "bbc-athletics", url: "https://feeds.bbci.co.uk/sport/athletics/rss.xml", sourceName: "BBC Sport", category: "sports", country: "global", language: "en", subcategory: "athletics" },
  { id: "espn-nba", url: "https://www.espn.com/espn/rss/nba/news", sourceName: "ESPN", category: "sports", country: "us", language: "en", subcategory: "basketball" },
  { id: "espn-mlb", url: "https://www.espn.com/espn/rss/mlb/news", sourceName: "ESPN", category: "sports", country: "us", language: "en", subcategory: "baseball" },
  { id: "espn-nfl", url: "https://www.espn.com/espn/rss/nfl/news", sourceName: "ESPN", category: "sports", country: "us", language: "en", subcategory: "american-football" },
  { id: "espn-mma", url: "https://www.espn.com/espn/rss/mma/news", sourceName: "ESPN", category: "sports", country: "us", language: "en", subcategory: "mma" },

  // ---- Entertainment / lifestyle / gaming
  { id: "bbc-ents", url: "https://feeds.bbci.co.uk/news/entertainment_and_arts/rss.xml", sourceName: "BBC News", category: "entertainment", country: "global", language: "en" },
  { id: "guardian-culture", url: "https://www.theguardian.com/culture/rss", sourceName: "The Guardian", category: "entertainment", country: "global", language: "en" },
  { id: "guardian-life", url: "https://www.theguardian.com/lifeandstyle/rss", sourceName: "The Guardian", category: "lifestyle", country: "global", language: "en" },
  { id: "polygon", url: "https://www.polygon.com/rss/index.xml", sourceName: "Polygon", category: "gaming", country: "us", language: "en" },
  { id: "eurogamer", url: "https://www.eurogamer.net/feed", sourceName: "Eurogamer", category: "gaming", country: "gb", language: "en" },

  // ---- Country desks (used for Local + country pages)
  { id: "adaderana", url: "https://www.adaderana.lk/rss.php", sourceName: "Ada Derana", category: "local", country: "lk", language: "en" },
  { id: "dailymirror-lk", url: "https://www.dailymirror.lk/RSS_Feeds/breaking-news", sourceName: "Daily Mirror (LK)", category: "local", country: "lk", language: "en" },
  { id: "ndtv", url: "https://feeds.feedburner.com/ndtvnews-top-stories", sourceName: "NDTV", category: "local", country: "in", language: "en" },
  { id: "thehindu", url: "https://www.thehindu.com/news/national/feeder/default.rss", sourceName: "The Hindu", category: "local", country: "in", language: "en" },
  { id: "bbc-uk", url: "https://feeds.bbci.co.uk/news/uk/rss.xml", sourceName: "BBC News", category: "local", country: "gb", language: "en" },
  { id: "cbc", url: "https://www.cbc.ca/webfeed/rss/rss-topstories", sourceName: "CBC", category: "local", country: "ca", language: "en" },
  { id: "abc-au", url: "https://www.abc.net.au/news/feed/51120/rss.xml", sourceName: "ABC News (AU)", category: "local", country: "au", language: "en" },
  { id: "japantimes", url: "https://www.japantimes.co.jp/feed/", sourceName: "The Japan Times", category: "local", country: "jp", language: "en" },
  { id: "cnn-intl", url: "https://rss.cnn.com/rss/edition.rss", sourceName: "CNN", category: "local", country: "us", language: "en" },
];

export const COUNTRIES: { code: string; name: string; flag: string; gl?: string; ceid?: string }[] = [
  { code: "lk", name: "Sri Lanka", flag: "🇱🇰" },
  { code: "in", name: "India", flag: "🇮🇳" },
  { code: "us", name: "United States", flag: "🇺🇸" },
  { code: "gb", name: "United Kingdom", flag: "🇬🇧" },
  { code: "au", name: "Australia", flag: "🇦🇺" },
  { code: "ca", name: "Canada", flag: "🇨🇦" },
  { code: "jp", name: "Japan", flag: "🇯🇵" },
  { code: "de", name: "Germany", flag: "🇩🇪" },
  { code: "fr", name: "France", flag: "🇫🇷" },
  { code: "cn", name: "China", flag: "🇨🇳" },
  { code: "br", name: "Brazil", flag: "🇧🇷" },
  { code: "za", name: "South Africa", flag: "🇿🇦" },
  { code: "pk", name: "Pakistan", flag: "🇵🇰" },
  { code: "bd", name: "Bangladesh", flag: "🇧🇩" },
  { code: "ae", name: "United Arab Emirates", flag: "🇦🇪" },
  { code: "sg", name: "Singapore", flag: "🇸🇬" },
  { code: "my", name: "Malaysia", flag: "🇲🇾" },
  { code: "nz", name: "New Zealand", flag: "🇳🇿" },
  { code: "it", name: "Italy", flag: "🇮🇹" },
  { code: "es", name: "Spain", flag: "🇪🇸" },
  { code: "nl", name: "Netherlands", flag: "🇳🇱" },
  { code: "se", name: "Sweden", flag: "🇸🇪" },
  { code: "ng", name: "Nigeria", flag: "🇳🇬" },
  { code: "ke", name: "Kenya", flag: "🇰🇪" },
  { code: "eg", name: "Egypt", flag: "🇪🇬" },
  { code: "sa", name: "Saudi Arabia", flag: "🇸🇦" },
  { code: "tr", name: "Türkiye", flag: "🇹🇷" },
  { code: "ru", name: "Russia", flag: "🇷🇺" },
  { code: "kr", name: "South Korea", flag: "🇰🇷" },
  { code: "id", name: "Indonesia", flag: "🇮🇩" },
  { code: "ph", name: "Philippines", flag: "🇵🇭" },
  { code: "mx", name: "Mexico", flag: "🇲🇽" },
  { code: "ar", name: "Argentina", flag: "🇦🇷" },
  { code: "np", name: "Nepal", flag: "🇳🇵" },
  { code: "af", name: "Afghanistan", flag: "🇦🇫" },
  { code: "ua", name: "Ukraine", flag: "🇺🇦" },
  { code: "il", name: "Israel", flag: "🇮🇱" },
  { code: "qa", name: "Qatar", flag: "🇶🇦" },
  { code: "ch", name: "Switzerland", flag: "🇨🇭" },
  { code: "ie", name: "Ireland", flag: "🇮🇪" },
];

export const TOPICS = [
  "AI",
  "Android",
  "Apple",
  "Space",
  "Cricket",
  "Football",
  "Gaming",
  "Markets",
  "Formula 1",
  "Climate",
  "Elections",
  "Startups",
  "Health",
  "Cybersecurity",
  "Crypto",
  "Travel",
];

export const SPORTS = [
  { id: "football", label: "Football" },
  { id: "cricket", label: "Cricket" },
  { id: "basketball", label: "Basketball" },
  { id: "tennis", label: "Tennis" },
  { id: "formula1", label: "Formula 1" },
  { id: "baseball", label: "Baseball" },
  { id: "american-football", label: "American Football" },
  { id: "rugby", label: "Rugby" },
  { id: "golf", label: "Golf" },
  { id: "boxing", label: "Boxing" },
  { id: "mma", label: "MMA" },
  { id: "athletics", label: "Athletics" },
];

export function countryName(code: string) {
  return COUNTRIES.find((c) => c.code === code)?.name ?? code.toUpperCase();
}
