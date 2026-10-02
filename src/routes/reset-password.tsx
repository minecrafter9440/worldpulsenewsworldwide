import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Set a new password — GlobalNow" },
      { name: "description", content: "Choose a new password for your GlobalNow account." },
      { property: "og:title", content: "Set a new password — GlobalNow" },
      { property: "og:description", content: "Reset your GlobalNow account password." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPassword,
});

function ResetPassword() {
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Password updated");
    navigate({ to: "/account" });
  }

  return (
    <main className="mx-auto max-w-md px-5 py-16">
      <h1 className="font-display text-3xl font-bold">Set a new password</h1>
      <p className="mt-2 text-sm text-muted-foreground">Open this page from the link in your reset email.</p>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <label className="block text-sm font-medium">
          New password
          <input
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-sm border border-input bg-background px-3 py-2.5 text-sm"
          />
        </label>
        <button disabled={busy} className="w-full rounded-sm bg-primary py-2.5 text-sm font-semibold text-primary-foreground">
          {busy ? "Saving…" : "Update password"}
        </button>
      </form>
    </main>
  );
}
