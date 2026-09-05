import { FEEDS, type FeedSource } from "./feeds";
import type { Article, Category, FeedResult } from "./types";

/* ------------------------------------------------------------------ *
 * Tiny XML helpers (Workers runtime has no DOMParser)
 * ------------------------------------------------------------------ */

function decodeEntities(input: string): string {
  return input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, d: string) => String.fromCodePoint(Number(d)))
    .replace(/&amp;/g, "&");
}

function stripHtml(input: string): string {
  return decodeEntities(input.replace(/<[^>]*>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

function tagText(block: string, names: string[]): string {
  for (const name of names) {
    const m = block.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, "i"));
    if (m?.[1]) {
      const value = decodeEntities(m[1]).trim();
      if (value) return value;
    }
  }
  return "";
}

function attrOf(block: string, tagPattern: string, attr: string): string {
  const re = new RegExp(`<${tagPattern}\\b[^>]*\\b${attr}=["']([^"']+)["'][^>]*>`, "i");
  const m = block.match(re);
  return m?.[1] ? decodeEntities(m[1]).trim() : "";
}

function isValidHttpUrl(value: string): boolean {
  if (!value) return false;
  try {
    const u = new URL(value);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}

function looksLikeImage(url: string, type?: string | undefined): boolean {
  if (type && type.startsWith("image/")) return true;
  if (type && !type.startsWith("image/")) return false;
  return /\.(jpe?g|png|webp|avif|gif)(\?|$)/i.test(url) || /\/(image|img|media)s?\//i.test(url);
}

/* ------------------------------------------------------------------ *
 * Image extraction — provider-independent, per item
 * ------------------------------------------------------------------ */

export interface ImageDiagnostic {
  reason: "missing" | "invalid" | "extracted";
  field?: string;
}

function extractImage(block: string): { imageUrl: string; diagnostic: ImageDiagnostic } {
  const candidates: { field: string; url: string; type?: string | undefined }[] = [];

  const push = (field: string, url: string, type?: string | undefined) => {
    if (url) candidates.push({ field, url: url.trim(), type });
  };

  // media:content / media:thumbnail (may appear multiple times — take the first valid)
  for (const m of block.matchAll(/<media:content\b[^>]*>/gi)) {
    const url = /url=["']([^"']+)["']/i.exec(m[0])?.[1] ?? "";
    const type = /(?:type|medium)=["']([^"']+)["']/i.exec(m[0])?.[1];
    push("media:content", decodeEntities(url), type === "image" ? "image/*" : type);
  }
  for (const m of block.matchAll(/<media:thumbnail\b[^>]*>/gi)) {
    push("media:thumbnail", decodeEntities(/url=["']([^"']+)["']/i.exec(m[0])?.[1] ?? ""), "image/*");
  }
  for (const m of block.matchAll(/<enclosure\b[^>]*>/gi)) {
    const url = /url=["']([^"']+)["']/i.exec(m[0])?.[1] ?? "";
    const type = /type=["']([^"']+)["']/i.exec(m[0])?.[1];
    push("enclosure", decodeEntities(url), type);
  }
  // Atom <link rel="enclosure" .../>
  for (const m of block.matchAll(/<link\b[^>]*rel=["']enclosure["'][^>]*>/gi)) {
    const url = /href=["']([^"']+)["']/i.exec(m[0])?.[1] ?? "";
    const type = /type=["']([^"']+)["']/i.exec(m[0])?.[1];
    push("atom:enclosure", decodeEntities(url), type);
  }
  // Common JSON-ish / namespaced single fields
  push("image", tagText(block, ["image", "imageUrl", "image_url", "thumbnail", "thumbnailUrl", "urlToImage"]));
  push("itunes:image", attrOf(block, "itunes:image", "href"));
  push("post-thumbnail", attrOf(block, "media:group", "url"));

  // Inline <img> inside description / content:encoded
  const html = `${tagText(block, ["content:encoded"])} ${tagText(block, ["description", "summary", "content"])}`;
  const inline = /<img\b[^>]*\bsrc=["']([^"']+)["']/i.exec(html)?.[1];
  if (inline) push("description:img", decodeEntities(inline));

  const rawCount = candidates.length;
  for (const c of candidates) {
    const url = c.url.startsWith("//") ? `https:${c.url}` : c.url;
    if (isValidHttpUrl(url) && looksLikeImage(url, c.type)) {
      return { imageUrl: url, diagnostic: { reason: "extracted", field: c.field } };
    }
  }
  return {
    imageUrl: "",
    diagnostic: { reason: rawCount > 0 ? "invalid" : "missing" },
  };
}

/* ------------------------------------------------------------------ *
 * Normalization
 * ------------------------------------------------------------------ */

function stableId(url: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < url.length; i++) {
    h1 = ((h1 ^ url.charCodeAt(i)) * 0x01000193) >>> 0;
    h2 = ((h2 + url.charCodeAt(i) * 31) ^ (h2 << 5)) >>> 0;
  }
  return h1.toString(36) + h2.toString(36);
}

const STOP = new Set([
  "the", "a", "an", "of", "in", "on", "for", "to", "and", "with", "at", "as", "is", "are",
  "was", "were", "by", "from", "after", "over", "into", "its", "his", "her", "their", "it",
  "new", "says", "said", "will", "be", "that", "this", "how", "why", "what",
]);

function tokens(title: string): string[] {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 2 && !STOP.has(t));
}

function keywordTags(text: string): string[] {
  const counts = new Map<string, number>();
  for (const t of tokens(text)) counts.set(t, (counts.get(t) ?? 0) + 1);
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([t]) => t);
}

function parseItems(xml: string): string[] {
  const items = [...xml.matchAll(/<item\b[\s\S]*?<\/item>/gi)].map((m) => m[0]);
  if (items.length) return items;
  return [...xml.matchAll(/<entry\b[\s\S]*?<\/entry>/gi)].map((m) => m[0]);
}

function itemLink(block: string): string {
  const direct = tagText(block, ["link"]);
  if (isValidHttpUrl(direct)) return direct;
  const alternate =
    /<link\b[^>]*rel=["']alternate["'][^>]*href=["']([^"']+)["']/i.exec(block)?.[1] ??
    /<link\b[^>]*href=["']([^"']+)["']/i.exec(block)?.[1] ??
    "";
  const guid = tagText(block, ["guid", "id"]);
  const candidate = decodeEntities(alternate) || guid;
  return isValidHttpUrl(candidate) ? candidate : "";
}

function normalizeItem(block: string, feed: FeedSource): Article | null {
  const title = stripHtml(tagText(block, ["title"]));
  const url = itemLink(block);
  if (!title || !url) return null;

  const description = stripHtml(tagText(block, ["description", "summary"])).slice(0, 400);
  const content = stripHtml(tagText(block, ["content:encoded", "content"])).slice(0, 1200);
  const { imageUrl, diagnostic } = extractImage(block);
  const dateRaw =
    tagText(block, ["pubDate", "published", "dc:date", "updated", "lastBuildDate"]) || new Date().toISOString();
  const parsed = new Date(dateRaw);
  const publishedAt = Number.isNaN(parsed.getTime()) ? new Date().toISOString() : parsed.toISOString();
  const author = stripHtml(tagText(block, ["dc:creator", "author", "name"])).slice(0, 80);

  if (process.env["NODE_ENV"] !== "production" && diagnostic.reason !== "extracted") {
    console.info(`[globalnow:image] ${diagnostic.reason} image for "${title.slice(0, 60)}" (${feed.id})`);
  }

  let sourceUrl = feed.url;
  try {
    sourceUrl = new URL(url).origin;
  } catch {
    /* keep feed url */
  }

  return {
    id: stableId(url),
    title,
    description: description || content.slice(0, 300),
    content,
    imageUrl,
    sourceName: feed.sourceName,
    sourceUrl,
    author,
    publishedAt,
    updatedAt: publishedAt,
    category: feed.category,
    subcategory: feed.subcategory ?? "",
    country: feed.country,
    region: feed.country === "global" ? "global" : feed.country,
    language: feed.language,
    tags: keywordTags(`${title} ${description}`),
    url,
    isBreaking: false,
    isTrending: false,
    relevanceScore: 0,
    popularityScore: 0,
    clusterSources: [],
  };
}

/* ------------------------------------------------------------------ *
 * Fetch + cache
 * ------------------------------------------------------------------ */

interface CacheEntry {
  articles: Article[];
  fetchedAt: number;
  ok: boolean;
}

const CACHE = new Map<string, CacheEntry>();
/** Serve from memory without re-fetching for this long (normal, healthy behaviour). */
const TTL_MS = 5 * 60 * 1000;
/** How long a cached copy may be served after the live refresh actually failed. */
const STALE_MS = 6 * 60 * 60 * 1000;

export interface ProviderStatus {
  id: string;
  status: "ok" | "failed";
  count: number;
  sourceName: string;
  /** Served from the in-memory cache (fresh cache — still healthy). */
  cached?: boolean;
  /** Served from cache because the live refresh failed — this is degraded. */
  fallback?: boolean;
  httpStatus?: number;
  error?: string;
  durationMs?: number;
}

async function fetchOnce(feed: FeedSource, timeoutMs: number): Promise<Article[]> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(feed.url, {
      signal: controller.signal,
      headers: {
        "User-Agent": "GlobalNow/1.0 (+news aggregator; RSS reader)",
        Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.5",
      },
    });
    if (!res.ok) {
      const err = new Error(`HTTP ${res.status}`) as Error & { httpStatus?: number };
      err.httpStatus = res.status;
      throw err;
    }
    const xml = await res.text();
    const articles = parseItems(xml)
      .map((block) => normalizeItem(block, feed))
      .filter((a): a is Article => a !== null);
    if (!articles.length) throw new Error("no items parsed");
    return articles;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchFeed(feed: FeedSource): Promise<{ articles: Article[]; status: ProviderStatus }> {
  const cached = CACHE.get(feed.url);
  const now = Date.now();
  if (cached && now - cached.fetchedAt < TTL_MS) {
    return {
      articles: cached.articles,
      status: { id: feed.id, status: "ok", count: cached.articles.length, sourceName: feed.sourceName, cached: true },
    };
  }

  const started = Date.now();
  let lastError: (Error & { httpStatus?: number }) | undefined;
  // One retry: transient RSS timeouts and 5xx are common and recover immediately.
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const articles = await fetchOnce(feed, attempt === 0 ? 8000 : 12000);
      CACHE.set(feed.url, { articles, fetchedAt: Date.now(), ok: true });
      return {
        articles,
        status: {
          id: feed.id,
          status: "ok",
          count: articles.length,
          sourceName: feed.sourceName,
          durationMs: Date.now() - started,
        },
      };
    } catch (err) {
      lastError = err as Error & { httpStatus?: number };
    }
  }

  console.warn(`[globalnow:feed] ${feed.id} failed: ${lastError?.message}`);
  const base: ProviderStatus = {
    id: feed.id,
    status: "failed",
    count: 0,
    sourceName: feed.sourceName,
    durationMs: Date.now() - started,
    ...(lastError?.httpStatus ? { httpStatus: lastError.httpStatus } : {}),
    ...(lastError?.message ? { error: lastError.message } : {}),
  };
  if (cached && now - cached.fetchedAt < STALE_MS) {
    return {
      articles: cached.articles,
      status: { ...base, status: "ok", count: cached.articles.length, cached: true, fallback: true },
    };
  }
  return { articles: [], status: base };
}


export async function fetchFeeds(feeds: FeedSource[]): Promise<{ articles: Article[]; statuses: ProviderStatus[] }> {
  const results = await Promise.all(feeds.map((f) => fetchFeed(f)));
  return {
    articles: results.flatMap((r) => r.articles),
    statuses: results.map((r) => r.status),
  };
}

/* ------------------------------------------------------------------ *
 * Google News RSS provider (query / country scoped, no key required)
 * ------------------------------------------------------------------ */

export function googleNewsFeed(opts: { query?: string; country?: string; topicLabel?: string }): FeedSource {
  const gl = (opts.country ?? "us").toUpperCase();
  const hl = "en";
  const params = `hl=${hl}&gl=${gl}&ceid=${gl}:${hl}`;
  const url = opts.query
    ? `https://news.google.com/rss/search?q=${encodeURIComponent(opts.query)}&${params}`
    : `https://news.google.com/rss?${params}`;
  return {
    id: `gnews-${opts.query ?? opts.country ?? "top"}`,
    url,
    sourceName: "Google News",
    category: "world",
    country: opts.country ?? "global",
    language: hl,
    subcategory: opts.topicLabel ?? "",
  };
}

/** Google News titles arrive as "Headline - Publisher"; split the publisher out. */
export function splitGoogleNewsSource(article: Article): Article {
  if (article.sourceName !== "Google News") return article;
  const idx = article.title.lastIndexOf(" - ");
  if (idx > 20) {
    return { ...article, title: article.title.slice(0, idx), sourceName: article.title.slice(idx + 3).trim() };
  }
  return article;
}

/* ------------------------------------------------------------------ *
 * Dedupe / cluster / rank
 * ------------------------------------------------------------------ */

function similarity(a: string[], b: string[]): number {
  if (!a.length || !b.length) return 0;
  const setB = new Set(b);
  const inter = a.filter((t) => setB.has(t)).length;
  return inter / new Set([...a, ...b]).size;
}

export function clusterAndRank(input: Article[]): Article[] {
  const byUrl = new Map<string, Article>();
  for (const a of input) if (!byUrl.has(a.url)) byUrl.set(a.url, a);
  const articles = [...byUrl.values()];

  const clusters: { tokens: string[]; lead: Article; members: Article[] }[] = [];
  for (const article of articles) {
    const t = tokens(article.title);
    const match = clusters.find(
      (c) =>
        similarity(c.tokens, t) > 0.45 &&
        Math.abs(new Date(c.lead.publishedAt).getTime() - new Date(article.publishedAt).getTime()) < 36 * 3600 * 1000,
    );
    if (match) match.members.push(article);
    else clusters.push({ tokens: t, lead: article, members: [article] });
  }

  const now = Date.now();
  const out: Article[] = [];
  for (const cluster of clusters) {
    const members = cluster.members.sort((a, b) => {
      const imageBonus = (b.imageUrl ? 1 : 0) - (a.imageUrl ? 1 : 0);
      if (imageBonus !== 0) return imageBonus;
      return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
    });
    const lead = members[0]!;
    const others = members
      .slice(1)
      .filter((m) => m.sourceName !== lead.sourceName)
      .map((m) => ({ sourceName: m.sourceName, url: m.url }));
    const distinctSources = new Set(members.map((m) => m.sourceName)).size;
    const ageHours = Math.max(0.25, (now - new Date(lead.publishedAt).getTime()) / 3600000);
    const recency = Math.max(0, 1 - ageHours / 48);
    const popularityScore = Math.min(1, (distinctSources - 1) / 4) * 0.6 + recency * 0.4;
    const relevanceScore = recency * 0.7 + (lead.imageUrl ? 0.15 : 0) + Math.min(0.15, others.length * 0.05);

    out.push({
      ...lead,
      clusterSources: others,
      popularityScore,
      relevanceScore,
      isTrending: distinctSources >= 3 && ageHours < 24,
      isBreaking: ageHours < 1.5 && distinctSources >= 2,
    });
  }

  return out.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
}

/* ------------------------------------------------------------------ *
 * Public helpers
 * ------------------------------------------------------------------ */

export function feedsFor(opts: { category?: Category; country?: string; subcategory?: string }): FeedSource[] {
  return FEEDS.filter((f) => {
    if (opts.category && f.category !== opts.category) return false;
    if (opts.subcategory && f.subcategory !== opts.subcategory) return false;
    if (opts.country && f.country !== opts.country) return false;
    return true;
  });
}

export async function buildResult(feeds: FeedSource[], limit = 60): Promise<FeedResult> {
  let { articles, statuses } = await fetchFeeds(feeds);

  // Fallback provider: if every configured source is down, try Google News (keyless)
  // before falling back to whatever is left in cache.
  const healthy = statuses.filter((s) => s.status === "ok");
  if (!healthy.length) {
    const fallback = await fetchFeeds([googleNewsFeed({})]);
    articles = [...articles, ...fallback.articles];
    statuses = [...statuses, ...fallback.statuses];
  }

  const ranked = clusterAndRank(articles.map(splitGoogleNewsSource));

  // Degraded only when nothing was actually refreshed successfully: every source
  // either failed outright or served a cached copy AFTER a failed refresh.
  // A warm, in-TTL cache hit (`cached` without `fallback`) is the normal healthy path.
  const liveOrWarm = statuses.filter((s) => s.status === "ok" && !s.fallback);
  const degraded = liveOrWarm.length === 0;

  return {
    articles: ranked.slice(0, limit),
    providers: statuses.map(({ id, status, count, sourceName, cached, fallback, httpStatus, error, durationMs }) => ({
      id,
      status,
      count,
      sourceName,
      ...(cached ? { cached } : {}),
      ...(fallback ? { fallback } : {}),
      ...(httpStatus ? { httpStatus } : {}),
      ...(error ? { error } : {}),
      ...(durationMs ? { durationMs } : {}),
    })),
    fetchedAt: new Date().toISOString(),
    stale: degraded && ranked.length > 0,
  };
}


export { FEEDS };
