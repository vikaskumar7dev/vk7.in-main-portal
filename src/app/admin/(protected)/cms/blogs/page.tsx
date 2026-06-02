import BlogManager from "@/components/admin/cms/BlogManager";
import { ensureFlatFileCMSReady, listBlogs } from "@/lib/flat-file-cms/service";

export default async function CMSBlogsPage() {
  await ensureFlatFileCMSReady();
  const blogs = await listBlogs();

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-foreground/10 bg-background/80 p-6 shadow-sm">
        <p className="text-xs font-mono uppercase tracking-[0.2em] text-accent">
          Blog Management
        </p>
        <h1 className="mt-3 text-4xl font-black tracking-tight">
          AI-assisted article workflow
        </h1>
      </section>
      <BlogManager initialBlogs={blogs} />
    </div>
  );
}
