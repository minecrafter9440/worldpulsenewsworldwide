import {
  Globe2,
  MapPin,
  Landmark,
  TrendingUp,
  Cpu,
  FlaskConical,
  HeartPulse,
  Trophy,
  Clapperboard,
  Sparkles,
  Leaf,
  Gamepad2,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";
import type { Category } from "@/lib/news/types";

const FALLBACKS: Record<Category, { icon: LucideIcon; accent: string; label: string }> = {
  world: { icon: Globe2, accent: "text-cat-world", label: "World" },
  local: { icon: MapPin, accent: "text-cat-local", label: "Local" },
  politics: { icon: Landmark, accent: "text-cat-politics", label: "Politics" },
  business: { icon: TrendingUp, accent: "text-cat-business", label: "Business" },
  technology: { icon: Cpu, accent: "text-cat-technology", label: "Technology" },
  science: { icon: FlaskConical, accent: "text-cat-science", label: "Science" },
  health: { icon: HeartPulse, accent: "text-cat-health", label: "Health" },
  sports: { icon: Trophy, accent: "text-cat-sports", label: "Sports" },
  entertainment: { icon: Clapperboard, accent: "text-cat-entertainment", label: "Entertainment" },
  lifestyle: { icon: Sparkles, accent: "text-cat-lifestyle", label: "Lifestyle" },
  environment: { icon: Leaf, accent: "text-cat-environment", label: "Environment" },
  gaming: { icon: Gamepad2, accent: "text-cat-gaming", label: "Gaming" },
};

function isUsableUrl(url: string): boolean {
  if (!url || typeof url !== "string") return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function devDiagnostic(reason: string, title: string, url: string) {
  if (import.meta.env.DEV) {
    console.info(`[worldpulse:image] ${reason} — "${title.slice(0, 60)}" ${url ? `(${url})` : ""}`);
  }
}

interface ArticleImageProps {
  /** Normalized article image URL — never a provider-specific field. */
  imageUrl: string;
  category: Category;
  title: string;
  /** Article id: used as a React key seed so image state never leaks between articles. */
  articleId: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}

function ImageInner({ imageUrl, category, title, className, sizes, priority }: Omit<ArticleImageProps, "articleId">) {
  const valid = isUsableUrl(imageUrl);
  const [failed, setFailed] = useState(false);
  const fallback = FALLBACKS[category] ?? FALLBACKS.world;
  const Icon = fallback.icon;

  useEffect(() => {
    if (!imageUrl) devDiagnostic("no provider image", title, "");
    else if (!valid) devDiagnostic("invalid image url", title, imageUrl);
  }, [imageUrl, valid, title]);

  if (!valid || failed) {
    return (
      <div
        className={cn(
          "flex h-full w-full items-center justify-center bg-surface",
          "bg-[radial-gradient(circle_at_30%_20%,var(--color-accent),transparent_60%)]",
          className,
        )}
        role="img"
        aria-label={`${fallback.label} — no photo supplied by the publisher`}
      >
        <div className="flex flex-col items-center gap-1.5 opacity-70">
          <Icon className={cn("h-7 w-7", fallback.accent)} aria-hidden />
          <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            {fallback.label}
          </span>
        </div>
      </div>
    );
  }

  return (
    <img
      src={imageUrl}
      alt={title}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      sizes={sizes ?? "(max-width: 768px) 100vw, 50vw"}
      referrerPolicy="no-referrer"
      onError={() => {
        devDiagnostic("image request failed → category fallback", title, imageUrl);
        setFailed(true);
      }}
      className={cn("h-full w-full object-cover", className)}
    />
  );
}

/**
 * Per-article image with validation + category-specific fallback.
 * `key={articleId}` guarantees a fresh component instance per article, so a
 * failed load on one card can never mark another article's image as broken.
 */
export function ArticleImage({ articleId, ...rest }: ArticleImageProps) {
  return <ImageInner key={articleId} {...rest} />;
}
