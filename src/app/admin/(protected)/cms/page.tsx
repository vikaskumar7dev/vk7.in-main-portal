import Link from "next/link";

import { getCMSDashboardSnapshot, getSettings } from "@/lib/flat-file-cms/service";

const cmsLinks = [
  { href: "/admin/cms/blogs", label: "Blog Manager" },
  { href: "/admin/cms/pages", label: "Pages & Sections" },
  { href: "/admin/cms/media", label: "Media Library" },
  { href: "/admin/cms/settings", label: "Settings" },
];

export default async function CMSDashboardPage() {
  const [snapshot, settings] = await Promise.all([
    getCMSDashboardSnapshot(),
    getSettings(),
  ]);

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-foreground/10 bg-background/80 p-6 shadow-sm">
        <p className="text-xs font-mono uppercase tracking-[0.2em] text-accent">
          Flat-File CMS
        </p>
        <h1 className="mt-3 text-4xl font-black tracking-tight">
          Content operations without a traditional database
        </h1>
        <p className="mt-3 max-w-3xl text-sm text-foreground/60">
          All content is stored in JSON files under <code>/db/tables</code>, media is stored in <code>/public/uploads/images</code>, and Gemini-assisted workflows are available from the editor surfaces.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-4">
        <StatCard label="Blogs" value={String(snapshot.blogCount)} />
        <StatCard label="Pages" value={String(snapshot.pageCount)} />
        <StatCard label="Sections" value={String(snapshot.sectionCount)} />
        <StatCard label="Media" value={String(snapshot.mediaCount)} />
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-3xl border border-foreground/10 bg-background/80 p-6 shadow-sm">
          <h2 className="text-2xl font-black tracking-tight">Quick links</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {cmsLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-3xl border border-foreground/10 bg-foreground/5 p-5 text-sm font-semibold text-foreground/75 transition-colors hover:border-accent hover:text-accent"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-foreground/10 bg-background/80 p-6 shadow-sm">
          <h2 className="text-2xl font-black tracking-tight">Global site settings</h2>
          <div className="mt-4 space-y-3 text-sm text-foreground/70">
            <p>
              <span className="font-semibold text-foreground">Site:</span> {settings?.siteName || "Not configured"}
            </p>
            <p>
              <span className="font-semibold text-foreground">Contact:</span> {settings?.contactEmail || "Not configured"}
            </p>
            <p>
              <span className="font-semibold text-foreground">Description:</span> {settings?.siteDescription || "Not configured"}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-3xl border border-foreground/10 bg-background/80 p-5 shadow-sm">
      <p className="text-sm text-foreground/60">{label}</p>
      <p className="mt-2 text-3xl font-black">{value}</p>
    </div>
  );
}
