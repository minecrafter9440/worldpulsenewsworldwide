import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import type { Article } from "@/lib/news/types";
import { useSession } from "@/lib/auth";

export interface SavedRow {
  id: string;
  article_key: string;
  title: string;
  url: string;
  image_url: string | null;
  source_name: string | null;
  category_slug: string | null;
  published_at: string | null;
  created_at: string;
}

/** Saved articles live in the database, scoped to the signed-in user by RLS. */
export function useSavedArticles() {
  const { user, ready } = useSession();
  const qc = useQueryClient();
  const key = ["saved", user?.id];

  const query = useQuery({
    queryKey: key,
    enabled: !!user,
    queryFn: async (): Promise<SavedRow[]> => {
      const { data, error } = await supabase
        .from("saved_articles")
        .select("id, article_key, title, url, image_url, source_name, category_slug, published_at, created_at")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const save = useMutation({
    mutationFn: async (a: Article) => {
      const { error } = await supabase.from("saved_articles").insert({
        user_id: user!.id,
        article_key: a.id,
        title: a.title,
        url: a.url,
        image_url: a.imageUrl || null,
        source_name: a.sourceName,
        category_slug: a.category,
        published_at: a.publishedAt,
      });
      if (error && error.code !== "23505") throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: key }),
  });

  const remove = useMutation({
    mutationFn: async (articleKey: string) => {
      const { error } = await supabase.from("saved_articles").delete().eq("article_key", articleKey);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: key }),
  });

  const rows = query.data ?? [];
  return {
    user,
    ready,
    rows,
    loading: query.isLoading,
    isSaved: (id: string) => rows.some((r) => r.article_key === id),
    save,
    remove,
  };
}
