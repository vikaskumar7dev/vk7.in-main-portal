"use client";

import Image from "next/image";
import { type ReactNode, useMemo, useState } from "react";

import { CMSBlog } from "@/lib/flat-file-cms/types";

const emptyBlog: Omit<CMSBlog, "id" | "createdAt" | "updatedAt"> = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  status: "draft",
  featuredImage: null,
  featuredImageAlt: null,
  seoTitle: "",
  seoDescription: "",
  seoKeywords: [],
  tags: [],
  authorId: null,
  publishedAt: null,
};

export default function BlogManager({ initialBlogs }: { initialBlogs: CMSBlog[] }) {
  const initialSelectedBlog = initialBlogs[0] || null;
  const [blogs, setBlogs] = useState<CMSBlog[]>(initialBlogs);
  const [selectedId, setSelectedId] = useState<string | null>(
    initialSelectedBlog?.id || null,
  );
  const [form, setForm] = useState(
    initialSelectedBlog ? toEditableBlog(initialSelectedBlog) : emptyBlog,
  );
  const [saving, setSaving] = useState(false);
  const [aiPrompt, setAiPrompt] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  const selectedBlog = useMemo(
    () => blogs.find((item) => item.id === selectedId) || null,
    [blogs, selectedId],
  );

  async function loadBlogs() {
    const response = await fetch("/api/blogs", { cache: "no-store" });
    const data = (await response.json()) as CMSBlog[];
    setBlogs(data);

    if (data[0] && !selectedId) {
      setSelectedId(data[0].id);
      setForm(toEditableBlog(data[0]));
    }

  }

  function selectBlog(blog: CMSBlog | null) {
    setSelectedId(blog?.id || null);
    setForm(blog ? toEditableBlog(blog) : emptyBlog);
    setMessage(null);
  }

  function updateField<Key extends keyof typeof emptyBlog>(
    key: Key,
    value: (typeof emptyBlog)[Key],
  ) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function saveBlog() {
    setSaving(true);
    setMessage(null);

    const payload = {
      ...form,
      seoKeywords: normalizeTags(form.seoKeywords),
      tags: normalizeTags(form.tags),
      publishedAt:
        form.status === "published"
          ? form.publishedAt || new Date().toISOString()
          : null,
    };

    const response = await fetch(selectedId ? `/api/blogs/${selectedId}` : "/api/blogs", {
      method: selectedId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok) {
      setMessage(data.error || "Failed to save blog.");
      setSaving(false);
      return;
    }

    await loadBlogs();
    setSelectedId(data.id);
    setForm(toEditableBlog(data));
    setMessage("Blog saved successfully.");
    setSaving(false);
  }

  async function deleteCurrentBlog() {
    if (!selectedId) return;

    const response = await fetch(`/api/blogs/${selectedId}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      const data = await response.json().catch(() => ({ error: "Failed to delete blog." }));
      setMessage(data.error || "Failed to delete blog.");
      return;
    }

    await loadBlogs();
    selectBlog(null);
    setMessage("Blog deleted.");
  }

  async function generateDraft() {
    if (!aiPrompt.trim()) {
      setMessage("Add a prompt first so Gemini knows what to write.");
      return;
    }

    setMessage("Generating draft...");
    const response = await fetch("/api/ai/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: aiPrompt }),
    });
    const data = await response.json();

    if (!response.ok) {
      setMessage(data.error || "AI draft generation failed.");
      return;
    }

    setForm((current) => ({
      ...current,
      title: current.title || data.title,
      seoTitle: current.seoTitle || data.title,
      content: data.content || current.content,
    }));
    setMessage("Draft generated.");
  }

  async function generateSEO() {
    setMessage("Generating SEO metadata...");
    const response = await fetch("/api/ai/seo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: form.title, content: form.content }),
    });
    const data = await response.json();

    if (!response.ok) {
      setMessage(data.error || "SEO generation failed.");
      return;
    }

    setForm((current) => ({
      ...current,
      seoTitle: data.seoTitle || current.seoTitle,
      seoDescription: data.seoDescription || current.seoDescription,
      seoKeywords: Array.isArray(data.keywords) ? data.keywords : current.seoKeywords,
    }));
    setMessage("SEO metadata generated.");
  }

  async function generateExcerpt() {
    setMessage("Generating excerpt...");
    const response = await fetch("/api/ai/excerpt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: form.title, content: form.content }),
    });
    const data = await response.json();

    if (!response.ok) {
      setMessage(data.error || "Excerpt generation failed.");
      return;
    }

    setForm((current) => ({
      ...current,
      excerpt: data.excerpt || current.excerpt,
    }));
    setMessage("Excerpt generated.");
  }

  async function uploadFeaturedImage(file: File) {
    const body = new FormData();
    body.append("file", file);
    body.append("generateAlt", "true");
    body.append("context", form.title || "Blog featured image");

    setMessage("Uploading image...");
    const response = await fetch("/api/upload", {
      method: "POST",
      body,
    });
    const data = await response.json();

    if (!response.ok) {
      setMessage(data.error || "Upload failed.");
      return;
    }

    setForm((current) => ({
      ...current,
      featuredImage: data.url,
      featuredImageAlt: data.altText || current.featuredImageAlt,
    }));
    setMessage("Featured image uploaded.");
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
      <section className="rounded-3xl border border-foreground/10 bg-background/80 p-5 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-accent">
              Blogs
            </p>
            <h2 className="mt-2 text-2xl font-black tracking-tight">
              Flat-file articles
            </h2>
          </div>
          <button
            onClick={() => selectBlog(null)}
            className="rounded-2xl border border-foreground/10 px-4 py-2 text-xs font-bold uppercase tracking-widest text-foreground/70 transition-colors hover:border-accent hover:text-accent"
          >
            New
          </button>
        </div>

        <div className="mt-5 space-y-3">
          {blogs.length ? (
            blogs.map((blog) => (
              <button
                key={blog.id}
                onClick={() => selectBlog(blog)}
                className={`w-full rounded-2xl border p-4 text-left transition-colors ${
                  selectedId === blog.id
                    ? "border-accent/30 bg-accent/10"
                    : "border-foreground/10 bg-foreground/5 hover:border-foreground/20"
                }`}
              >
                <p className="text-xs font-mono uppercase tracking-[0.2em] text-foreground/50">
                  {blog.status}
                </p>
                <h3 className="mt-2 text-lg font-bold">{blog.title}</h3>
                <p className="mt-2 line-clamp-2 text-sm text-foreground/60">
                  {blog.excerpt || "No excerpt yet."}
                </p>
              </button>
            ))
          ) : (
            <p className="rounded-2xl border border-dashed border-foreground/15 p-4 text-sm text-foreground/60">
              No blogs yet. Create the first one from the editor.
            </p>
          )}
        </div>
      </section>

      <section className="space-y-6 rounded-3xl border border-foreground/10 bg-background/80 p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-accent">
              Editor
            </p>
            <h2 className="mt-2 text-3xl font-black tracking-tight">
              {selectedBlog ? "Edit blog post" : "Create blog post"}
            </h2>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={saveBlog}
              disabled={saving}
              className="rounded-2xl bg-foreground px-4 py-3 text-sm font-bold text-background transition-opacity disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save Blog"}
            </button>
            {selectedId ? (
              <button
                onClick={deleteCurrentBlog}
                className="rounded-2xl border border-red-400/30 px-4 py-3 text-sm font-bold text-red-400"
              >
                Delete
              </button>
            ) : null}
          </div>
        </div>

        <div className="rounded-3xl border border-foreground/10 bg-foreground/5 p-5">
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-accent">
            Gemini Tools
          </p>
          <div className="mt-4 grid gap-3 lg:grid-cols-[minmax(0,1fr)_auto_auto_auto]">
            <input
              value={aiPrompt}
              onChange={(event) => setAiPrompt(event.target.value)}
              placeholder="Write a blog about AI-powered real estate operations..."
              className="rounded-2xl border border-foreground/10 bg-background px-4 py-3 outline-none focus:border-accent"
            />
            <button
              onClick={generateDraft}
              className="rounded-2xl border border-foreground/10 px-4 py-3 text-sm font-semibold"
            >
              Generate Draft
            </button>
            <button
              onClick={generateSEO}
              className="rounded-2xl border border-foreground/10 px-4 py-3 text-sm font-semibold"
            >
              Smart SEO
            </button>
            <button
              onClick={generateExcerpt}
              className="rounded-2xl border border-foreground/10 px-4 py-3 text-sm font-semibold"
            >
              Summarize
            </button>
          </div>
        </div>

        {message ? (
          <p className="rounded-2xl border border-foreground/10 bg-foreground/5 px-4 py-3 text-sm text-foreground/70">
            {message}
          </p>
        ) : null}

        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Title">
            <input
              value={form.title}
              onChange={(event) => updateField("title", event.target.value)}
              className="field-input"
            />
          </Field>
          <Field label="Slug">
            <input
              value={form.slug}
              onChange={(event) => updateField("slug", event.target.value)}
              className="field-input"
            />
          </Field>
          <Field label="Status">
            <select
              value={form.status}
              onChange={(event) => updateField("status", event.target.value as CMSBlog["status"])}
              className="field-input"
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          </Field>
          <Field label="Published At">
            <input
              type="datetime-local"
              value={toDateTimeInput(form.publishedAt)}
              onChange={(event) =>
                updateField(
                  "publishedAt",
                  event.target.value
                    ? new Date(event.target.value).toISOString()
                    : null,
                )
              }
              className="field-input"
            />
          </Field>
        </div>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
          <Field label="Content">
            <textarea
              value={form.content}
              onChange={(event) => updateField("content", event.target.value)}
              rows={18}
              className="field-input min-h-[420px]"
            />
          </Field>

          <div className="space-y-4">
            <Field label="Featured Image URL">
              <input
                value={form.featuredImage || ""}
                onChange={(event) => updateField("featuredImage", event.target.value || null)}
                className="field-input"
              />
            </Field>
            <Field label="Upload Featured Image">
              <input
                type="file"
                accept="image/*"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) {
                    void uploadFeaturedImage(file);
                  }
                }}
                className="field-input"
              />
            </Field>
            <Field label="Image Alt Text">
              <input
                value={form.featuredImageAlt || ""}
                onChange={(event) =>
                  updateField("featuredImageAlt", event.target.value || null)
                }
                className="field-input"
              />
            </Field>
            {form.featuredImage ? (
              <Image
                src={form.featuredImage}
                alt={form.featuredImageAlt || "Blog featured image"}
                width={720}
                height={420}
                className="w-full rounded-2xl border border-foreground/10 object-cover"
              />
            ) : null}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Excerpt">
            <textarea
              value={form.excerpt}
              onChange={(event) => updateField("excerpt", event.target.value)}
              rows={5}
              className="field-input"
            />
          </Field>
          <div className="space-y-4">
            <Field label="Tags (comma separated)">
              <input
                value={form.tags.join(", ")}
                onChange={(event) =>
                  updateField("tags", normalizeTags(event.target.value))
                }
                className="field-input"
              />
            </Field>
            <Field label="SEO Title">
              <input
                value={form.seoTitle}
                onChange={(event) => updateField("seoTitle", event.target.value)}
                className="field-input"
              />
            </Field>
            <Field label="SEO Keywords (comma separated)">
              <input
                value={form.seoKeywords.join(", ")}
                onChange={(event) =>
                  updateField("seoKeywords", normalizeTags(event.target.value))
                }
                className="field-input"
              />
            </Field>
          </div>
        </div>

        <Field label="SEO Description">
          <textarea
            value={form.seoDescription}
            onChange={(event) => updateField("seoDescription", event.target.value)}
            rows={4}
            className="field-input"
          />
        </Field>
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

function normalizeTags(value: string[] | string) {
  if (Array.isArray(value)) {
    return value.filter(Boolean).map((item) => item.trim());
  }

  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function toEditableBlog(blog: CMSBlog): Omit<CMSBlog, "id" | "createdAt" | "updatedAt"> {
  return {
    title: blog.title,
    slug: blog.slug,
    excerpt: blog.excerpt,
    content: blog.content,
    status: blog.status,
    featuredImage: blog.featuredImage,
    featuredImageAlt: blog.featuredImageAlt,
    seoTitle: blog.seoTitle,
    seoDescription: blog.seoDescription,
    seoKeywords: blog.seoKeywords,
    tags: blog.tags,
    authorId: blog.authorId,
    publishedAt: blog.publishedAt,
  };
}

function toDateTimeInput(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  const hours = `${date.getHours()}`.padStart(2, "0");
  const minutes = `${date.getMinutes()}`.padStart(2, "0");
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}
