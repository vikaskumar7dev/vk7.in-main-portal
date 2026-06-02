import { getAdminContent } from "@/lib/social-hub/service";

export default async function AdminContentPage() {
  const items = await getAdminContent();

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-foreground/10 bg-background/80 p-6 shadow-sm">
        <p className="text-xs font-mono uppercase tracking-[0.2em] text-accent">Unified Feed</p>
        <h2 className="mt-3 text-3xl font-black tracking-tight">Synced content</h2>
        <p className="mt-3 text-sm text-foreground/60">Every normalized platform item lands here before you decide what should appear in the public showcase.</p>
      </section>
      <div className="space-y-4">
        {items.length ? items.map((item) => (
          <div key={`${item.platform}-${item.externalId}`} className="rounded-3xl border border-foreground/10 bg-background/80 p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-mono uppercase tracking-[0.2em] text-accent">{item.platform}</p>
                <h3 className="mt-2 text-xl font-bold">{item.title}</h3>
              </div>
              <span className="rounded-full bg-foreground/5 px-3 py-1 text-xs font-mono uppercase tracking-widest text-foreground/70">{item.kind}</span>
            </div>
            <p className="mt-3 text-sm text-foreground/60">{item.excerpt || item.body || "No excerpt available."}</p>
            <a href={item.url} target="_blank" rel="noreferrer" className="mt-4 inline-block text-sm font-semibold text-accent">Open source item</a>
          </div>
        )) : <div className="rounded-3xl border border-foreground/10 bg-background/80 p-6 text-sm text-foreground/60">No content has been synced yet.</div>}
      </div>
    </div>
  );
}

