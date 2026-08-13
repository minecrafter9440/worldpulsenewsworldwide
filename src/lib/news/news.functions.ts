import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import type { Article, Category, FeedResult } from "./types";

const categoryEnum = z.enum([
  "world",
  "local",
  "politics",
  "business",
  "technology",
  "science",
  "health",
  "sports",
  "entertainment",
  "lifestyle",
  "environment",
  "gaming",
]);

const feedInput = z.object({
  category: categoryEnum.optional(),
  country: z.string().min(2).max(3).optional(),
  subcategory: z.string().max(40).optional(),
  limit: z.number().int().min(1).max(120).default(40),
});

export const getFeed = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => feedInput.parse(input ?? {}))
  .handler(async ({ data }): Promise<FeedResult> => {
    const rss = await import("./rss.server");
    const { FEEDS } = await import("./feeds");

    let feeds = rss.feedsFor({
      ...(data.category ? { category: data.category as Category } : {}),
      ...(data.subcategory ? { subcategory: data.subcategory } : {}),
    });

    if (data.country) {
      const local = FEEDS.filter((f) => f.country === data.country);
      feeds = data.category ? feeds.filter((f) => f.country === data.country || f.country === "global") : local;
      if (!local.length || !data.category) {
        feeds = [...local, rss.googleNewsFeed({ country: data.country })];
      }
    }

    if (!feeds.length) {
      feeds = FEEDS.filter((f) => f.category === "world");
    }

    return rss.buildResult(feeds, data.limit);
  });

export const getTopStories = createServerFn({ method: "GET" }).handler(async (): Promise<FeedResult> => {
  const rss = await import("./rss.server");
  const { FEEDS } = await import("./feeds");
  const feeds = FEEDS.filter((f) =>
    ["world", "politics", "business", "technology", "sports", "science", "entertainment"].includes(f.category),
  );
  return rss.buildResult(feeds, 100);
});

export const searchNews = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) =>
    z
      .object({
        q: z.string().trim().min(1).max(120),
        country: z.string().min(2).max(3).optional(),
        limit: z.number().int().min(1).max(80).default(40),
      })
      .parse(input),
  )
  .handler(async ({ data }): Promise<FeedResult> => {
    const rss = await import("./rss.server");
    const feed = rss.googleNewsFeed({
      query: data.q,
      ...(data.country ? { country: data.country } : {}),
    });
    return rss.buildResult([feed], data.limit);
  });

export const getTopicNews = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => z.object({ topic: z.string().trim().min(1).max(60) }).parse(input))
  .handler(async ({ data }): Promise<FeedResult> => {
    const rss = await import("./rss.server");
    return rss.buildResult([rss.googleNewsFeed({ query: data.topic, topicLabel: data.topic })], 40);
  });

export const getArticleById = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => z.object({ id: z.string().min(3).max(40) }).parse(input))
  .handler(async ({ data }): Promise<Article | null> => {
    const rss = await import("./rss.server");
    const { FEEDS } = await import("./feeds");
    const { articles } = await rss.fetchFeeds(FEEDS);
    const found = articles.map(rss.splitGoogleNewsSource).find((a) => a.id === data.id);
    return found ?? null;
  });

export const getProviderHealth = createServerFn({ method: "GET" }).handler(async () => {
  const rss = await import("./rss.server");
  const { FEEDS } = await import("./feeds");
  const { statuses } = await rss.fetchFeeds(FEEDS);
  const failed = statuses.filter((s) => s.status === "failed");
  return {
    checkedAt: new Date().toISOString(),
    providers: statuses,
    news: failed.length === 0 ? "ONLINE" : failed.length < statuses.length / 3 ? "DEGRADED" : "OFFLINE",
    cache: "ONLINE" as const,
    sports: "DEGRADED" as const, // sports news only; no live-score provider configured
    totalArticles: statuses.reduce((n, s) => n + s.count, 0),
  };
});
