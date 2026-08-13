import { useCallback, useEffect, useState } from "react";

import type { Article, Category } from "./news/types";

/* ------------------------------------------------------------------ *
 * Local-first persistence layer.
 * Server state lives in TanStack Query; user state lives here.
 * ------------------------------------------------------------------ */

export type ThemeMode = "light" | "dark" | "system";

export interface Preferences {
  onboarded: boolean;
  theme: ThemeMode;
  interests: Category[];
  countries: string[];
  topics: string[];
  sports: string[];
  language: string;
  textScale: number;
  historyEnabled: boolean;
  personalization: boolean;
  notifications: {
    breaking: boolean;
    sports: boolean;
    teams: boolean;
    technology: boolean;
    business: boolean;
    world: boolean;
    dailyBriefing: boolean;
  };
}

export const DEFAULT_PREFERENCES: Preferences = {
  onboarded: false,
  theme: "system",
  interests: ["world", "technology", "sports", "business"],
  countries: ["lk", "us", "gb"],
  topics: ["AI", "Cricket"],
  sports: ["cricket", "football"],
  language: "en",
  textScale: 1,
  historyEnabled: true,
  personalization: true,
  notifications: {
    breaking: true,
    sports: true,
    teams: false,
    technology: true,
    business: false,
    world: true,
    dailyBriefing: false,
  },
};

export interface HistoryEntry {
  article: Article;
  viewedAt: string;
}

export interface SavedEntry {
  article: Article;
  savedAt: string;
}

export interface NotificationEntry {
  id: string;
  type: "breaking" | "sports" | "personalized" | "briefing";
  title: string;
  message: string;
  articleId?: string;
  createdAt: string;
  read: boolean;
}

const KEYS = {
  prefs: "wp:preferences",
  saved: "wp:bookmarks",
  history: "wp:history",
  cache: "wp:articles",
  notifications: "wp:notifications",
} as const;

type Key = (typeof KEYS)[keyof typeof KEYS];

const listeners = new Map<string, Set<() => void>>();

function emit(key: string) {
  listeners.get(key)?.forEach((fn) => fn());
}

function read<T>(key: Key, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write<T>(key: Key, value: T) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked — keep app working */
  }
  emit(key);
}

function usePersisted<T>(key: Key, fallback: T) {
  const [value, setValue] = useState<T>(fallback);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setValue(read(key, fallback));
    setHydrated(true);
    const sub = () => setValue(read(key, fallback));
    if (!listeners.has(key)) listeners.set(key, new Set());
    listeners.get(key)!.add(sub);
    window.addEventListener("storage", sub);
    return () => {
      listeners.get(key)?.delete(sub);
      window.removeEventListener("storage", sub);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const update = useCallback(
    (next: T | ((prev: T) => T)) => {
      const resolved =
        typeof next === "function" ? (next as (prev: T) => T)(read(key, fallback)) : next;
      write(key, resolved);
      setValue(resolved);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key],
  );

  return { value, update, hydrated };
}

/* ---------------- preferences ---------------- */

export function usePreferences() {
  const { value, update, hydrated } = usePersisted<Preferences>(KEYS.prefs, DEFAULT_PREFERENCES);
  const prefs: Preferences = {
    ...DEFAULT_PREFERENCES,
    ...value,
    notifications: { ...DEFAULT_PREFERENCES.notifications, ...(value?.notifications ?? {}) },
  };
  const setPrefs = useCallback(
    (patch: Partial<Preferences>) => update((prev) => ({ ...DEFAULT_PREFERENCES, ...prev, ...patch })),
    [update],
  );
  const toggleIn = useCallback(
    <K extends "interests" | "countries" | "topics" | "sports">(field: K, item: string) =>
      update((prev) => {
        const base = { ...DEFAULT_PREFERENCES, ...prev };
        const list = base[field] as string[];
        const next = list.includes(item) ? list.filter((i) => i !== item) : [...list, item];
        return { ...base, [field]: next } as Preferences;
      }),
    [update],
  );
  return { prefs, setPrefs, toggleIn, hydrated };
}

/* ---------------- article cache (offline + lookup) ---------------- */

export function cacheArticles(articles: Article[]) {
  if (typeof window === "undefined" || !articles.length) return;
  const existing = read<Record<string, Article>>(KEYS.cache, {});
  for (const a of articles) existing[a.id] = a;
  const entries = Object.entries(existing)
    .sort((a, b) => new Date(b[1].publishedAt).getTime() - new Date(a[1].publishedAt).getTime())
    .slice(0, 400);
  write(KEYS.cache, Object.fromEntries(entries));
}

export function getCachedArticle(id: string): Article | null {
  return read<Record<string, Article>>(KEYS.cache, {})[id] ?? null;
}

export function getCachedArticles(): Article[] {
  return Object.values(read<Record<string, Article>>(KEYS.cache, {})).sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
  );
}

export function clearArticleCache() {
  write<Record<string, Article>>(KEYS.cache, {});
}

/* ---------------- bookmarks ---------------- */

export function useBookmarks() {
  const { value, update, hydrated } = usePersisted<SavedEntry[]>(KEYS.saved, []);
  const isSaved = useCallback((id: string) => value.some((e) => e.article.id === id), [value]);
  const toggle = useCallback(
    (article: Article) =>
      update((prev) =>
        prev.some((e) => e.article.id === article.id)
          ? prev.filter((e) => e.article.id !== article.id)
          : [{ article, savedAt: new Date().toISOString() }, ...prev],
      ),
    [update],
  );
  const remove = useCallback(
    (id: string) => update((prev) => prev.filter((e) => e.article.id !== id)),
    [update],
  );
  return { saved: value, isSaved, toggle, remove, hydrated };
}

/* ---------------- reading history ---------------- */

export function recordView(article: Article) {
  if (typeof window === "undefined") return;
  const prefs = read<Preferences>(KEYS.prefs, DEFAULT_PREFERENCES);
  if (prefs.historyEnabled === false) return;
  const prev = read<HistoryEntry[]>(KEYS.history, []).filter((e) => e.article.id !== article.id);
  write(KEYS.history, [{ article, viewedAt: new Date().toISOString() }, ...prev].slice(0, 200));
}

export function useHistory() {
  const { value, update, hydrated } = usePersisted<HistoryEntry[]>(KEYS.history, []);
  return { history: value, clear: () => update([]), hydrated };
}

/* ---------------- notification center ---------------- */

export function useNotifications() {
  const { value, update, hydrated } = usePersisted<NotificationEntry[]>(KEYS.notifications, []);
  const push = useCallback(
    (entries: Omit<NotificationEntry, "read">[]) =>
      update((prev) => {
        const known = new Set(prev.map((n) => n.id));
        const fresh = entries.filter((n) => !known.has(n.id)).map((n) => ({ ...n, read: false }));
        return [...fresh, ...prev].slice(0, 60);
      }),
    [update],
  );
  const markAllRead = useCallback(() => update((prev) => prev.map((n) => ({ ...n, read: true }))), [update]);
  const markRead = useCallback(
    (id: string) => update((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n))),
    [update],
  );
  const clear = useCallback(() => update([]), [update]);
  return { notifications: value, push, markRead, markAllRead, clear, hydrated, unread: value.filter((n) => !n.read).length };
}

/* ---------------- personalized ranking (client-side) ---------------- */

export function personalize(articles: Article[], prefs: Preferences): Article[] {
  if (!prefs.personalization) return articles;
  const interests = new Set(prefs.interests);
  const countries = new Set(prefs.countries);
  const topics = prefs.topics.map((t) => t.toLowerCase());
  const perSource = new Map<string, number>();

  return [...articles]
    .map((a) => {
      let score = a.relevanceScore;
      if (interests.has(a.category)) score += 0.35;
      if (countries.has(a.country)) score += 0.25;
      const text = `${a.title} ${a.tags.join(" ")}`.toLowerCase();
      if (topics.some((t) => text.includes(t))) score += 0.3;
      score += a.popularityScore * 0.2;
      return { a, score };
    })
    .sort((x, y) => y.score - x.score)
    .filter(({ a }) => {
      // source diversity: max 3 consecutive-ranked items per source
      const count = perSource.get(a.sourceName) ?? 0;
      perSource.set(a.sourceName, count + 1);
      return count < 4;
    })
    .map(({ a }) => a);
}
