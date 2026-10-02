import { Bookmark, BookmarkCheck, Share2 } from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { useSavedArticles } from "@/lib/saved";
import type { Article } from "@/lib/news/types";

export function BookmarkButton({
  article,
  className,
  variant = "ghost",
}: {
  article: Article;
  className?: string;
  variant?: "ghost" | "solid";
}) {
  const { user, isSaved, save, remove } = useSavedArticles();
  const saved = isSaved(article.id);

  return (
    <button
      type="button"
      aria-label={saved ? "Remove from saved" : "Save story"}
      aria-pressed={saved}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!user) {
          toast("Sign in to save stories", {
            description: "Your reading list syncs across every device.",
            action: { label: "Sign in", onClick: () => (window.location.href = "/auth") },
          });
          return;
        }
        const op = saved ? remove.mutateAsync(article.id) : save.mutateAsync(article);
        op.then(
          () => toast.success(saved ? "Removed from Saved" : "Saved to your reading list"),
          () => toast.error("Couldn't update your reading list. Please try again."),
        );
      }}
      className={cn(
        "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors",
        variant === "solid"
          ? "bg-card/85 text-foreground backdrop-blur hover:bg-card"
          : "text-muted-foreground hover:bg-muted hover:text-foreground",
        saved && "text-primary",
        className,
      )}
    >
      {saved ? <BookmarkCheck className="h-[18px] w-[18px]" /> : <Bookmark className="h-[18px] w-[18px]" />}
    </button>
  );
}

export function ShareButton({ article, className }: { article: Article; className?: string }) {
  const share = async () => {
    const text = `${article.title}\n${article.sourceName}\n${article.url}`;
    try {
      const nav: Navigator | undefined = typeof navigator === "undefined" ? undefined : navigator;
      if (nav && typeof nav.share === "function") {
        await nav.share({ title: article.title, text: article.sourceName, url: article.url });
        return;
      }
      await nav?.clipboard.writeText(text);
      toast.success("Link copied to clipboard");
    } catch {
      /* user dismissed the share sheet */
    }
  };

  return (
    <button
      type="button"
      aria-label="Share story"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        void share();
      }}
      className={cn(
        "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
        className,
      )}
    >
      <Share2 className="h-[18px] w-[18px]" />
    </button>
  );
}
