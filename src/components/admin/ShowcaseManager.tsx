"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { ShowcaseItem } from "@/lib/social-hub/types";

export default function ShowcaseManager({ items }: { items: ShowcaseItem[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<number | null>(null);

  async function updateItem(id: number, patch: Partial<Pick<ShowcaseItem, "displayOrder" | "isVisible">>) {
    setBusyId(id);
    await fetch(`/api/admin/showcase/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    setBusyId(null);
    router.refresh();
  }

  return (
    <div className="space-y-4">
      {items.map((item) => (
        <div key={item.id} className="rounded-3xl border border-foreground/10 bg-background/80 p-5 shadow-sm">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs font-mono uppercase tracking-[0.2em] text-accent">{item.platform}</p>
              <h3 className="mt-2 text-xl font-bold">{item.title}</h3>
              <p className="mt-2 text-sm text-foreground/60">{item.summary || "No summary stored yet."}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <input type="number" defaultValue={item.displayOrder} onBlur={(event) => updateItem(item.id, { displayOrder: Number(event.target.value) })} className="w-24 rounded-2xl border border-foreground/10 bg-foreground/5 px-3 py-2 text-sm outline-none focus:border-accent" />
              <button onClick={() => updateItem(item.id, { isVisible: !item.isVisible })} disabled={busyId === item.id} className="rounded-2xl border border-accent/30 px-4 py-2 text-sm font-bold text-accent disabled:opacity-60">
                {busyId === item.id ? "Saving..." : item.isVisible ? "Hide" : "Show"}
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

