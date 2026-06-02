import PlatformManager from "@/components/admin/PlatformManager";
import { getAdminPlatforms } from "@/lib/social-hub/service";

export default async function AdminPlatformsPage() {
  const platforms = await getAdminPlatforms();

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-foreground/10 bg-background/80 p-6 shadow-sm">
        <p className="text-xs font-mono uppercase tracking-[0.2em] text-accent">Connectors</p>
        <h2 className="mt-3 text-3xl font-black tracking-tight">Platform connections</h2>
        <p className="mt-3 max-w-2xl text-sm text-foreground/60">
          Save tokens, identifiers, and provider-specific metadata here. Then run a sync to pull normalized profile and content data into your dashboard.
        </p>
      </section>
      <PlatformManager platforms={platforms} />
    </div>
  );
}

