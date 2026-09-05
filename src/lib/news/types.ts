export type Category =
  | "world"
  | "local"
  | "politics"
  | "business"
  | "technology"
  | "science"
  | "health"
  | "sports"
  | "entertainment"
  | "lifestyle"
  | "environment"
  | "gaming";

export interface Article {
  id: string;
  title: string;
  description: string;
  content: string;
  /** Normalized image URL. Empty string means the provider supplied no image. */
  imageUrl: string;
  sourceName: string;
  sourceUrl: string;
  author: string;
  publishedAt: string;
  updatedAt: string;
  category: Category;
  subcategory: string;
  country: string;
  region: string;
  language: string;
  tags: string[];
  url: string;
  isBreaking: boolean;
  isTrending: boolean;
  relevanceScore: number;
  popularityScore: number;
  /** Ids of other articles covering the same story (duplicate clustering). */
  clusterSources: { sourceName: string; url: string }[];
}

export interface ProviderReport {
  id: string;
  status: "ok" | "failed";
  count: number;
  sourceName: string;
  /** Served from a fresh in-memory cache — healthy. */
  cached?: boolean;
  /** Served from cache because the live refresh failed — degraded. */
  fallback?: boolean;
  httpStatus?: number;
  error?: string;
  durationMs?: number;
}

export interface FeedResult {
  articles: Article[];
  providers: ProviderReport[];
  fetchedAt: string;
  stale: boolean;
}

