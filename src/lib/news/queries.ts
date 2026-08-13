import { queryOptions } from "@tanstack/react-query";

import { getFeed, getTopStories, getTopicNews, searchNews, getArticleById, getProviderHealth } from "./news.functions";
import type { Category } from "./types";

const FIVE_MIN = 5 * 60 * 1000;

export const topStoriesQuery = () =>
  queryOptions({
    queryKey: ["news", "top"],
    queryFn: () => getTopStories(),
    staleTime: FIVE_MIN,
    gcTime: 30 * 60 * 1000,
  });

export const feedQuery = (params: { category?: Category; country?: string; subcategory?: string; limit?: number }) =>
  queryOptions({
    queryKey: ["news", "feed", params],
    queryFn: () => getFeed({ data: params }),
    staleTime: FIVE_MIN,
    gcTime: 30 * 60 * 1000,
  });

export const topicQuery = (topic: string) =>
  queryOptions({
    queryKey: ["news", "topic", topic],
    queryFn: () => getTopicNews({ data: { topic } }),
    staleTime: FIVE_MIN,
  });

export const searchQuery = (q: string, country?: string) =>
  queryOptions({
    queryKey: ["news", "search", q, country ?? ""],
    queryFn: () => searchNews({ data: { q, ...(country ? { country } : {}) } }),
    staleTime: 2 * 60 * 1000,
    enabled: q.trim().length > 1,
  });

export const articleQuery = (id: string) =>
  queryOptions({
    queryKey: ["news", "article", id],
    queryFn: () => getArticleById({ data: { id } }),
    staleTime: FIVE_MIN,
  });

export const healthQuery = () =>
  queryOptions({
    queryKey: ["ops", "health"],
    queryFn: () => getProviderHealth(),
    staleTime: 60 * 1000,
  });
