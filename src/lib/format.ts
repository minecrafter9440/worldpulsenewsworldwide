import { CATEGORIES } from "./news/feeds";
import type { Category } from "./news/types";

export function timeAgo(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "";
  const diff = Math.max(0, Date.now() - then);
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function categoryLabel(category: string): string {
  return CATEGORIES.find((c) => c.id === category)?.label ?? category;
}

const ACCENTS: Record<Category, string> = {
  world: "text-cat-world",
  local: "text-cat-local",
  politics: "text-cat-politics",
  business: "text-cat-business",
  technology: "text-cat-technology",
  science: "text-cat-science",
  health: "text-cat-health",
  sports: "text-cat-sports",
  entertainment: "text-cat-entertainment",
  lifestyle: "text-cat-lifestyle",
  environment: "text-cat-environment",
  gaming: "text-cat-gaming",
};

export function categoryAccent(category: Category): string {
  return ACCENTS[category] ?? ACCENTS.world;
}

export function readingTime(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}
