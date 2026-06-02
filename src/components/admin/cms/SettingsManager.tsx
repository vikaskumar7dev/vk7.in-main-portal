"use client";

import { type ReactNode, useState } from "react";

import { CMSSettings } from "@/lib/flat-file-cms/types";

type EditableSettings = Omit<CMSSettings, "id" | "createdAt" | "updatedAt">;

const emptySettings: EditableSettings = {
  siteName: "",
  siteDescription: "",
  logoUrl: null,
  socialLinks: [],
  contactEmail: "",
};

export default function SettingsManager({
  initialSettings,
}: {
  initialSettings: CMSSettings | null;
}) {
  const [settings, setSettings] = useState<EditableSettings>(
    initialSettings
      ? {
          siteName: initialSettings.siteName,
          siteDescription: initialSettings.siteDescription,
          logoUrl: initialSettings.logoUrl,
          socialLinks: initialSettings.socialLinks,
          contactEmail: initialSettings.contactEmail,
        }
      : emptySettings,
  );
  const [message, setMessage] = useState<string | null>(null);

  async function saveSettings() {
    const response = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    const data = await response.json();

    if (!response.ok) {
      setMessage(data.error || "Failed to save settings.");
      return;
    }

    setMessage("Settings saved.");
  }

  function updateSocialLink(index: number, key: "platform" | "url", value: string) {
    setSettings((current) => ({
      ...current,
      socialLinks: current.socialLinks.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [key]: value } : item,
      ),
    }));
  }

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-foreground/10 bg-background/80 p-6 shadow-sm">
        <p className="text-xs font-mono uppercase tracking-[0.2em] text-accent">
          Global Settings
        </p>
        <h2 className="mt-2 text-3xl font-black tracking-tight">
          Site configuration
        </h2>
        <p className="mt-3 max-w-2xl text-sm text-foreground/60">
          These values are stored in the flat-file settings table and can power the public site, CMS pages, and future navigation modules.
        </p>
      </section>

      {message ? (
        <div className="rounded-2xl border border-foreground/10 bg-foreground/5 px-4 py-3 text-sm text-foreground/70">
          {message}
        </div>
      ) : null}

      <section className="space-y-5 rounded-3xl border border-foreground/10 bg-background/80 p-6 shadow-sm">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Site Name">
            <input
              value={settings.siteName}
              onChange={(event) =>
                setSettings((current) => ({ ...current, siteName: event.target.value }))
              }
              className="field-input"
            />
          </Field>
          <Field label="Contact Email">
            <input
              type="email"
              value={settings.contactEmail}
              onChange={(event) =>
                setSettings((current) => ({
                  ...current,
                  contactEmail: event.target.value,
                }))
              }
              className="field-input"
            />
          </Field>
        </div>

        <Field label="Site Description">
          <textarea
            value={settings.siteDescription}
            onChange={(event) =>
              setSettings((current) => ({
                ...current,
                siteDescription: event.target.value,
              }))
            }
            rows={4}
            className="field-input"
          />
        </Field>

        <Field label="Logo URL">
          <input
            value={settings.logoUrl || ""}
            onChange={(event) =>
              setSettings((current) => ({
                ...current,
                logoUrl: event.target.value || null,
              }))
            }
            className="field-input"
          />
        </Field>

        <div className="space-y-4 rounded-3xl border border-foreground/10 bg-foreground/5 p-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-mono uppercase tracking-[0.2em] text-accent">
                Social Links
              </p>
              <h3 className="mt-2 text-xl font-black tracking-tight">
                Platform references
              </h3>
            </div>
            <button
              onClick={() =>
                setSettings((current) => ({
                  ...current,
                  socialLinks: [...current.socialLinks, { platform: "", url: "" }],
                }))
              }
              className="rounded-2xl border border-foreground/10 px-4 py-2 text-xs font-bold uppercase tracking-widest text-foreground/70"
            >
              Add Link
            </button>
          </div>

          <div className="space-y-3">
            {settings.socialLinks.map((item, index) => (
              <div key={`${item.platform}-${index}`} className="grid gap-3 md:grid-cols-[0.8fr_1.2fr_auto]">
                <input
                  value={item.platform}
                  onChange={(event) =>
                    updateSocialLink(index, "platform", event.target.value)
                  }
                  placeholder="Platform"
                  className="field-input"
                />
                <input
                  value={item.url}
                  onChange={(event) => updateSocialLink(index, "url", event.target.value)}
                  placeholder="https://..."
                  className="field-input"
                />
                <button
                  onClick={() =>
                    setSettings((current) => ({
                      ...current,
                      socialLinks: current.socialLinks.filter(
                        (_value, itemIndex) => itemIndex !== index,
                      ),
                    }))
                  }
                  className="rounded-2xl border border-red-400/30 px-4 py-3 text-sm font-semibold text-red-400"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>

        <button
          onClick={saveSettings}
          className="rounded-2xl bg-foreground px-5 py-3 text-sm font-bold text-background"
        >
          Save Settings
        </button>
      </section>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-semibold text-foreground/75">{label}</span>
      {children}
    </label>
  );
}
