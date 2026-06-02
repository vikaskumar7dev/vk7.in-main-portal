"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    const formData = new FormData(event.currentTarget);
    const username = String(formData.get("username") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    if (!username || !password) {
      setError("Username and password are required.");
      setSubmitting(false);
      return;
    }

    let response: Response;

    try {
      response = await fetch("/api/admin/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
    } catch {
      setError("Unable to reach the admin login endpoint.");
      setSubmitting(false);
      return;
    }

    if (!response.ok) {
      const data = await response.json().catch(() => ({ error: "Login failed" }));
      setError(data.error || "Login failed");
      setSubmitting(false);
      return;
    }

    router.push("/admin/cms");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6 py-24 text-foreground">
      <form onSubmit={handleSubmit} className="w-full max-w-md rounded-3xl border border-foreground/10 bg-background/80 p-8 shadow-sm">
        <p className="text-xs font-mono uppercase tracking-[0.2em] text-accent">Admin Access</p>
        <h1 className="mt-3 text-3xl font-black tracking-tight">Sign in to the CMS control center</h1>
        <p className="mt-3 text-sm text-foreground/60">Use your admin credentials to manage flat-file content, media, dynamic sections, and Gemini-powered writing tools.</p>
        <div className="mt-6 space-y-4">
          <input
            name="username"
            autoComplete="username"
            defaultValue="vikaskumar7dev"
            placeholder="Username"
            className="w-full rounded-2xl border border-foreground/10 bg-foreground/5 px-4 py-3 outline-none transition-colors focus:border-accent"
          />
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="Password"
            className="w-full rounded-2xl border border-foreground/10 bg-foreground/5 px-4 py-3 outline-none transition-colors focus:border-accent"
          />
        </div>
        {error ? <p className="mt-4 text-sm text-red-400">{error}</p> : null}
        <button type="submit" disabled={submitting} className="mt-6 w-full rounded-2xl bg-foreground px-4 py-3 text-sm font-bold text-background transition-opacity disabled:opacity-60">
          {submitting ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </div>
  );
}

