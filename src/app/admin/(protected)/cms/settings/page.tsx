import SettingsManager from "@/components/admin/cms/SettingsManager";
import { ensureFlatFileCMSReady, getSettings } from "@/lib/flat-file-cms/service";

export default async function CMSSettingsPage() {
  await ensureFlatFileCMSReady();
  const settings = await getSettings();

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-foreground/10 bg-background/80 p-6 shadow-sm">
        <p className="text-xs font-mono uppercase tracking-[0.2em] text-accent">
          Settings
        </p>
        <h1 className="mt-3 text-4xl font-black tracking-tight">
          Global site configuration
        </h1>
      </section>
      <SettingsManager initialSettings={settings || null} />
    </div>
  );
}
