import type { Session, User } from "@supabase/supabase-js";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import { supabase } from "@/integrations/supabase/client";

/** Client-side session state. Authorization is ALWAYS enforced again by RLS / server checks. */
export function useSession() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s);
      setReady(true);
    });
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setReady(true);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  return { session, user: (session?.user ?? null) as User | null, ready };
}

/** UI-only role hint. Every admin operation is protected by RLS using public.has_role(). */
export function useRoles(userId: string | undefined) {
  return useQuery({
    queryKey: ["roles", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase.from("user_roles").select("role").eq("user_id", userId!);
      if (error) throw error;
      return (data ?? []).map((r) => r.role);
    },
  });
}

export function useIsAdmin() {
  const { user, ready } = useSession();
  const roles = useRoles(user?.id);
  return {
    user,
    ready: ready && (!user || !roles.isLoading),
    isAdmin: !!roles.data?.includes("admin"),
    isEditor: !!roles.data?.some((r) => r === "admin" || r === "editor"),
  };
}

export function useSignOut() {
  const qc = useQueryClient();
  return async () => {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
  };
}

export function providerLabel(user: User | null): string {
  const p = user?.app_metadata?.["provider"];
  if (p === "google") return "Google";
  if (p === "apple") return "Apple";
  return "Email & password";
}
