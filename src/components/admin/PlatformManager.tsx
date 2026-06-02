"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { PlatformAccount, PlatformKey } from "@/lib/social-hub/types";

interface PlatformWithHealth extends PlatformAccount {
  health: { status: string; message: string };
}

const defaults: Record<PlatformKey, { identifierLabel: string; placeholder: string }> = {
  github: { identifierLabel: "GitHub username", placeholder: "vikaskumar7dev" },
  linkedin: { identifierLabel: "LinkedIn profile slug", placeholder: "vikaskumar7dev" },
  meta: { identifierLabel: "Instagram business id", placeholder: "1784..." },
  x: { identifierLabel: "X username", placeholder: "vikaskumar7dev" },
};

export default function PlatformManager({ platforms }: { platforms: PlatformWithHealth[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [metadataJson, setMetadataJson] = useState<Record<string, string>>({});

  async function handleConnect(platform: PlatformKey, formData: FormData) {
    setBusy(`${platform}:connect`);
    const response = await fetch(`/api/admin/platforms/${platform}/connect`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        identifier: formData.get("identifier"),
        accessToken: formData.get("accessToken"),
        refreshToken: formData.get("refreshToken"),
        metadataJson: metadataJson[platform] || "{}",
      }),
    });
    setBusy(null);
    if (response.ok) {
      router.refresh();
    }
  }

  async function handleSync(platform: PlatformKey) {
    setBusy(`${platform}:sync`);
    await fetch(`/api/admin/platforms/${platform}/sync`, { method: "POST" });
    setBusy(null);
    router.refresh();
  }

  return (
    <div className="space-y-5">
      {platforms.map((platform) => (
        <form
          key={platform.platform}
          action={(formData) => handleConnect(platform.platform, formData)}
          className="rounded-3xl border border-foreground/10 bg-background/80 p-6 shadow-sm"
        >
          <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
            <div>
              <p className="text-xs font-mono uppercase tracking-[0.2em] text-accent">{platform.displayName}</p>
              <h2 className="mt-2 text-2xl font-black capitalize">{platform.platform}</h2>
              <p className="mt-2 text-sm text-foreground/60">{platform.health.message}</p>
              {platform.lastError ? <p className="mt-2 text-xs text-red-400">{platform.lastError}</p> : null}
            </div>
            <div className="rounded-full bg-foreground/5 px-3 py-1 text-xs font-mono uppercase tracking-widest text-foreground/70">
              {platform.status}
            </div>
          </div>
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            <input name="identifier" defaultValue={platform.identifier || ""} placeholder={defaults[platform.platform].placeholder} className="rounded-2xl border border-foreground/10 bg-foreground/5 px-4 py-3 outline-none transition-colors focus:border-accent" />
            <input name="accessToken" type="password" placeholder="Access token" className="rounded-2xl border border-foreground/10 bg-foreground/5 px-4 py-3 outline-none transition-colors focus:border-accent" />
            <input name="refreshToken" type="password" placeholder="Refresh token (optional)" className="rounded-2xl border border-foreground/10 bg-foreground/5 px-4 py-3 outline-none transition-colors focus:border-accent" />
            <div className="rounded-2xl border border-foreground/10 bg-foreground/5 px-4 py-3 text-sm text-foreground/50">
              Identifier field: {defaults[platform.platform].identifierLabel}
            </div>
          </div>
          <textarea
            value={metadataJson[platform.platform] || "{}"}
            onChange={(event) => setMetadataJson((current) => ({ ...current, [platform.platform]: event.target.value }))}
            className="mt-3 min-h-28 w-full rounded-2xl border border-foreground/10 bg-foreground/5 px-4 py-3 font-mono text-xs outline-none transition-colors focus:border-accent"
            placeholder='Metadata JSON: {"profileUrl":"...","headline":"...","recentItems":[]}'
          />
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="submit" disabled={busy === `${platform.platform}:connect`} className="rounded-2xl bg-foreground px-4 py-3 text-sm font-bold text-background disabled:opacity-60">
              {busy === `${platform.platform}:connect` ? "Saving..." : "Save connector"}
            </button>
            <button type="button" onClick={() => handleSync(platform.platform)} disabled={busy === `${platform.platform}:sync`} className="rounded-2xl border border-accent/30 px-4 py-3 text-sm font-bold text-accent disabled:opacity-60">
              {busy === `${platform.platform}:sync` ? "Syncing..." : "Run sync"}
            </button>
          </div>
        </form>
      ))}
    </div>
  );
}

