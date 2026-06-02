import MediaLibrary from "@/components/admin/cms/MediaLibrary";
import { ensureFlatFileCMSReady, listMedia } from "@/lib/flat-file-cms/service";

export default async function CMSMediaPage() {
  await ensureFlatFileCMSReady();
  const media = await listMedia();

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-foreground/10 bg-background/80 p-6 shadow-sm">
        <p className="text-xs font-mono uppercase tracking-[0.2em] text-accent">
          Media Library
        </p>
        <h1 className="mt-3 text-4xl font-black tracking-tight">
          Uploads, previews, and alt text
        </h1>
      </section>
      <MediaLibrary initialMedia={media} />
    </div>
  );
}
