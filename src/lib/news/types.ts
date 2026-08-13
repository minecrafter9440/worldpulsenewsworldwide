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

export interface FeedResult {
  articles: Article[];
  providers: { id: string; status: "ok" | "failed"; count: number; sourceName: string }[];
  fetchedAt: string;
  stale: boolean;
}
