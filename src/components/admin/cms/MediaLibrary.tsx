"use client";

import Image from "next/image";
import { useState } from "react";

import { CMSMedia } from "@/lib/flat-file-cms/types";

export default function MediaLibrary({ initialMedia }: { initialMedia: CMSMedia[] }) {
  const [items, setItems] = useState<CMSMedia[]>(initialMedia);
  const [message, setMessage] = useState<string | null>(null);

  async function loadMedia() {
    const response = await fetch("/api/media", { cache: "no-store" });
    const data = (await response.json()) as CMSMedia[];
    setItems(data);
  }

  async function uploadFile(file: File) {
    const body = new FormData();
    body.append("file", file);
    body.append("generateAlt", "true");
    body.append("context", "CMS media library upload");

    setMessage("Uploading media...");
    const response = await fetch("/api/upload", {
      method: "POST",
      body,
    });
    const data = await response.json();

    if (!response.ok) {
      setMessage(data.error || "Upload failed.");
      return;
    }

    await loadMedia();
    setMessage("Media uploaded.");
  }

  async function updateAltText(id: string, altText: string) {
    await fetch(`/api/media/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ altText }),
    });
    await loadMedia();
  }

  async function deleteItem(id: string) {
    await fetch(`/api/media/${id}`, { method: "DELETE" });
    await loadMedia();
    setMessage("Media deleted.");
  }

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-foreground/10 bg-background/80 p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-accent">
              Media Library
            </p>
            <h2 className="mt-2 text-3xl font-black tracking-tight">
              Uploads and alt text
            </h2>
          </div>
          <input
            type="file"
            accept="image/*"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) {
                void uploadFile(file);
              }
            }}
            className="field-input max-w-xs"
          />
        </div>
        {message ? (
          <p className="mt-4 rounded-2xl border border-foreground/10 bg-foreground/5 px-4 py-3 text-sm text-foreground/70">
            {message}
          </p>
        ) : null}
      </section>

      <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {items.length ? (
          items.map((item) => (
            <article
              key={item.id}
              className="rounded-3xl border border-foreground/10 bg-background/80 p-4 shadow-sm"
            >
              <div className="overflow-hidden rounded-2xl border border-foreground/10 bg-foreground/5">
                <Image
                  src={item.url}
                  alt={item.altText || item.originalName}
                  width={720}
                  height={420}
                  className="h-52 w-full object-cover"
                />
              </div>
              <div className="mt-4 space-y-3">
                <div>
                  <p className="text-sm font-semibold">{item.originalName}</p>
                  <p className="text-xs text-foreground/50">{item.mimeType}</p>
                </div>
                <textarea
                  value={item.altText}
                  onChange={(event) => {
                    const nextValue = event.target.value;
                    setItems((current) =>
                      current.map((media) =>
                        media.id === item.id ? { ...media, altText: nextValue } : media,
                      ),
                    );
                  }}
                  rows={3}
                  className="field-input"
                />
                <div className="flex gap-3">
                  <button
                    onClick={() => void updateAltText(item.id, item.altText)}
                    className="flex-1 rounded-2xl bg-foreground px-4 py-3 text-sm font-bold text-background"
                  >
                    Save Alt Text
                  </button>
                  <button
                    onClick={() => void deleteItem(item.id)}
                    className="rounded-2xl border border-red-400/30 px-4 py-3 text-sm font-bold text-red-400"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))
        ) : (
          <div className="rounded-3xl border border-dashed border-foreground/20 bg-background/80 p-6 text-sm text-foreground/60">
            No media uploaded yet.
          </div>
        )}
      </section>
    </div>
  );
}
