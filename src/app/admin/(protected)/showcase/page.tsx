import ShowcaseManager from "@/components/admin/ShowcaseManager";
import { listShowcaseItems } from "@/lib/social-hub/repository";

export default async function AdminShowcasePage() {
  const items = await listShowcaseItems();

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-foreground/10 bg-background/80 p-6 shadow-sm">
        <p className="text-xs font-mono uppercase tracking-[0.2em] text-accent">Showcase</p>
        <h2 className="mt-3 text-3xl font-black tracking-tight">Public portfolio visibility</h2>
        <p className="mt-3 text-sm text-foreground/60">Toggle what appears on the public site and control the display order from this one place.</p>
      </section>
      <ShowcaseManager items={items} />
    </div>
  );
}

