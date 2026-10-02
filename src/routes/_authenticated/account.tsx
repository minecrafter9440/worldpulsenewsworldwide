import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { AppHeader, PageShell } from "@/components/AppHeader";
import { supabase } from "@/integrations/supabase/client";
import { providerLabel, useIsAdmin, useSignOut } from "@/lib/auth";
import { useSavedArticles } from "@/lib/saved";

export const Route = createFileRoute("/_authenticated/account")({
  head: () => ({
    meta: [
      { title: "Your account — GlobalNow" },
      { name: "description", content: "Manage your GlobalNow profile, password and saved stories." },
      { property: "og:title", content: "Your account — GlobalNow" },
      { property: "og:description", content: "Manage your GlobalNow account." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AccountPage,
});

const field = "mt-1 w-full rounded-sm border border-input bg-background px-3 py-2.5 text-sm";

function AccountPage() {
  const { user } = Route.useRouteContext();
  const { isAdmin } = useIsAdmin();
  const signOut = useSignOut();
  const navigate = useNavigate();
  const { rows } = useSavedArticles();

  const profile = useQuery({
    queryKey: ["profile", user.id],
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  const [name, setName] = useState("");
  const [newsletter, setNewsletter] = useState(false);
  useEffect(() => {
    if (profile.data) {
      setName(profile.data.display_name ?? "");
      setNewsletter(profile.data.newsletter);
    }
  }, [profile.data]);

  const saveProfile = useMutation({
    mutationFn: async () => {
      const { error } = await supabase
        .from("profiles")
        .upsert({ id: user.id, display_name: name, newsletter, updated_at: new Date().toISOString() });
      if (error) throw error;
    },
    onSuccess: () => toast.success("Profile saved"),
    onError: (e) => toast.error((e as Error).message),
  });

  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const changePw = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.auth.updateUser({ password: next, current_password: current } as never);
      if (error) throw error;
    },
    onSuccess: () => {
      setCurrent("");
      setNext("");
      toast.success("Password changed");
    },
    onError: (e) => toast.error((e as Error).message),
  });

  const isEmail = providerLabel(user) === "Email & password";

  return (
    <>
      <AppHeader title="Account" />
      <PageShell width="reading">
        <header className="mb-8 border-b-2 border-foreground pb-3">
          <p className="kicker text-[10px] text-muted-foreground">Your account</p>
          <h1 className="mt-1 font-display text-3xl font-bold">{name || user.email}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {user.email} · Signed in with {providerLabel(user)}
          </p>
        </header>

        <div className="grid gap-8">
          <section aria-labelledby="profile-h" className="border border-border p-5">
            <h2 id="profile-h" className="font-display text-xl font-bold">Profile</h2>
            <form
              className="mt-4 space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                saveProfile.mutate();
              }}
            >
              <label className="block text-sm font-medium">
                Display name
                <input className={field} value={name} onChange={(e) => setName(e.target.value)} />
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={newsletter} onChange={(e) => setNewsletter(e.target.checked)} />
                Send me the GlobalNow daily briefing
              </label>
              <button className="rounded-sm bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground">
                {saveProfile.isPending ? "Saving…" : "Save profile"}
              </button>
            </form>
          </section>

          <section className="border border-border p-5">
            <h2 className="font-display text-xl font-bold">Saved stories</h2>
            <p className="mt-1 text-sm text-muted-foreground">{rows.length} saved to your reading list.</p>
            <Link to="/saved" className="mt-3 inline-block text-sm font-semibold text-primary">
              Open reading list →
            </Link>
          </section>

          {isEmail ? (
            <section className="border border-border p-5">
              <h2 className="font-display text-xl font-bold">Change password</h2>
              <form
                className="mt-4 space-y-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  changePw.mutate();
                }}
              >
                <label className="block text-sm font-medium">
                  Current password
                  <input type="password" required autoComplete="current-password" className={field} value={current} onChange={(e) => setCurrent(e.target.value)} />
                </label>
                <label className="block text-sm font-medium">
                  New password
                  <input type="password" required minLength={8} autoComplete="new-password" className={field} value={next} onChange={(e) => setNext(e.target.value)} />
                </label>
                <button className="rounded-sm border border-border px-5 py-2 text-sm font-semibold hover:bg-muted">
                  {changePw.isPending ? "Updating…" : "Update password"}
                </button>
              </form>
            </section>
          ) : null}

          <div className="flex flex-wrap gap-3">
            <Link to="/settings" className="rounded-sm border border-border px-4 py-2 text-sm font-semibold">
              Reading preferences
            </Link>
            {isAdmin ? (
              <Link to="/admin" className="rounded-sm border border-border px-4 py-2 text-sm font-semibold">
                Newsroom admin
              </Link>
            ) : null}
            <button
              type="button"
              onClick={async () => {
                await signOut();
                navigate({ to: "/", replace: true });
              }}
              className="rounded-sm bg-foreground px-4 py-2 text-sm font-semibold text-background"
            >
              Sign out
            </button>
          </div>
        </div>
      </PageShell>
    </>
  );
}
