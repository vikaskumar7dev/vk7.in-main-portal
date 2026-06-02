import PageSectionManager from "@/components/admin/cms/PageSectionManager";
import {
  ensureFlatFileCMSReady,
  listPages,
  listSections,
} from "@/lib/flat-file-cms/service";

export default async function CMSPagesPage() {
  await ensureFlatFileCMSReady();
  const [pages, sections] = await Promise.all([listPages(), listSections()]);

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-foreground/10 bg-background/80 p-6 shadow-sm">
        <p className="text-xs font-mono uppercase tracking-[0.2em] text-accent">
          Pages & Sections
        </p>
        <h1 className="mt-3 text-4xl font-black tracking-tight">
          Dynamic landing page builder
        </h1>
      </section>
      <PageSectionManager initialPages={pages} initialSections={sections} />
    </div>
  );
}
