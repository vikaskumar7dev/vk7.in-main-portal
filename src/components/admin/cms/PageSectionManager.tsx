"use client";

import { type ReactNode, useMemo, useState } from "react";

import { CMSPage, CMSSection, CMSSectionField } from "@/lib/flat-file-cms/types";

const emptyPage: Omit<CMSPage, "id" | "createdAt" | "updatedAt"> = {
  title: "",
  slug: "",
  summary: "",
  status: "draft",
  seoTitle: "",
  seoDescription: "",
  seoKeywords: [],
  heroTitle: "",
  heroDescription: "",
};

const emptySection: Omit<CMSSection, "id" | "createdAt" | "updatedAt"> = {
  name: "",
  slug: "",
  pageId: null,
  order: 0,
  status: "draft",
  schema: [],
  content: {},
};

export default function PageSectionManager({
  initialPages,
  initialSections,
}: {
  initialPages: CMSPage[];
  initialSections: CMSSection[];
}) {
  const initialPage = initialPages[0] || null;
  const [pages, setPages] = useState<CMSPage[]>(initialPages);
  const [sections, setSections] = useState<CMSSection[]>(initialSections);
  const [pageId, setPageId] = useState<string | null>(initialPage?.id || null);
  const [sectionId, setSectionId] = useState<string | null>(null);
  const [pageForm, setPageForm] = useState(
    initialPage ? toEditablePage(initialPage) : emptyPage,
  );
  const [sectionForm, setSectionForm] = useState({
    ...emptySection,
    pageId: initialPage?.id || null,
    order: initialPage
      ? initialSections.filter((item) => item.pageId === initialPage.id).length
      : 0,
  });
  const [message, setMessage] = useState<string | null>(null);

  const pageSections = useMemo(
    () =>
      sections
        .filter((item) => item.pageId === pageId)
        .sort((left, right) => left.order - right.order),
    [pageId, sections],
  );

  async function loadAll() {
    const [pagesResponse, sectionsResponse] = await Promise.all([
      fetch("/api/pages", { cache: "no-store" }),
      fetch("/api/sections", { cache: "no-store" }),
    ]);

    const pagesData = (await pagesResponse.json()) as CMSPage[];
    const sectionsData = (await sectionsResponse.json()) as CMSSection[];
    setPages(pagesData);
    setSections(sectionsData);

    if (pagesData[0] && !pageId) {
      selectPage(pagesData[0]);
    }
  }

  function selectPage(page: CMSPage | null) {
    setPageId(page?.id || null);
    setPageForm(page ? toEditablePage(page) : emptyPage);
    setSectionId(null);
    setSectionForm({
      ...emptySection,
      pageId: page?.id || null,
      order: page
        ? sections.filter((item) => item.pageId === page.id).length
        : 0,
    });
    setMessage(null);
  }

  function selectSection(section: CMSSection | null) {
    setSectionId(section?.id || null);
    setSectionForm(
      section
        ? {
            name: section.name,
            slug: section.slug,
            pageId: section.pageId,
            order: section.order,
            status: section.status,
            schema: section.schema,
            content: section.content,
          }
        : {
            ...emptySection,
            pageId,
            order: pageSections.length,
          },
    );
  }

  async function savePage() {
    const response = await fetch(pageId ? `/api/pages/${pageId}` : "/api/pages", {
      method: pageId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(pageForm),
    });
    const data = await response.json();

    if (!response.ok) {
      setMessage(data.error || "Failed to save page.");
      return;
    }

    await loadAll();
    selectPage(data);
    setMessage("Page saved.");
  }

  async function saveSection() {
    const response = await fetch(
      sectionId ? `/api/sections/${sectionId}` : "/api/sections",
      {
        method: sectionId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(sectionForm),
      },
    );
    const data = await response.json();

    if (!response.ok) {
      setMessage(data.error || "Failed to save section.");
      return;
    }

    await loadAll();
    selectSection(data);
    setMessage("Section saved.");
  }

  async function removeCurrentPage() {
    if (!pageId) return;
    await fetch(`/api/pages/${pageId}`, { method: "DELETE" });
    await loadAll();
    selectPage(null);
    setMessage("Page deleted.");
  }

  async function removeCurrentSection() {
    if (!sectionId) return;
    await fetch(`/api/sections/${sectionId}`, { method: "DELETE" });
    await loadAll();
    selectSection(null);
    setMessage("Section deleted.");
  }

  function addSchemaField() {
    const nextField: CMSSectionField = {
      id: crypto.randomUUID(),
      key: `field_${sectionForm.schema.length + 1}`,
      label: `Field ${sectionForm.schema.length + 1}`,
      type: "text",
    };

    setSectionForm((current) => ({
      ...current,
      schema: [...current.schema, nextField],
      content: {
        ...current.content,
        [nextField.key]: "",
      },
    }));
  }

  function updateSchemaField(id: string, patch: Partial<CMSSectionField>) {
    setSectionForm((current) => {
      const nextSchema = current.schema.map((field) =>
        field.id === id ? { ...field, ...patch } : field,
      );
      return {
        ...current,
        schema: nextSchema,
      };
    });
  }

  function removeSchemaField(id: string) {
    setSectionForm((current) => {
      const field = current.schema.find((item) => item.id === id);
      if (!field) {
        return current;
      }

      const nextContent = { ...current.content };
      delete nextContent[field.key];

      return {
        ...current,
        schema: current.schema.filter((item) => item.id !== id),
        content: nextContent,
      };
    });
  }

  return (
    <div className="space-y-6">
      {message ? (
        <div className="rounded-2xl border border-foreground/10 bg-foreground/5 px-4 py-3 text-sm text-foreground/70">
          {message}
        </div>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
        <section className="rounded-3xl border border-foreground/10 bg-background/80 p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-mono uppercase tracking-[0.2em] text-accent">
                Pages
              </p>
              <h2 className="mt-2 text-2xl font-black tracking-tight">
                Landing pages
              </h2>
            </div>
            <button
              onClick={() => selectPage(null)}
              className="rounded-2xl border border-foreground/10 px-4 py-2 text-xs font-bold uppercase tracking-widest text-foreground/70"
            >
              New
            </button>
          </div>
          <div className="mt-5 space-y-3">
            {pages.map((page) => (
              <button
                key={page.id}
                onClick={() => selectPage(page)}
                className={`w-full rounded-2xl border p-4 text-left transition-colors ${
                  pageId === page.id
                    ? "border-accent/30 bg-accent/10"
                    : "border-foreground/10 bg-foreground/5"
                }`}
              >
                <p className="text-xs font-mono uppercase tracking-[0.2em] text-foreground/50">
                  {page.status}
                </p>
                <h3 className="mt-2 text-lg font-bold">{page.title}</h3>
                <p className="mt-2 text-sm text-foreground/60">{page.slug}</p>
              </button>
            ))}
          </div>
        </section>

        <section className="space-y-6 rounded-3xl border border-foreground/10 bg-background/80 p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-mono uppercase tracking-[0.2em] text-accent">
                Page Editor
              </p>
              <h2 className="mt-2 text-3xl font-black tracking-tight">
                {pageId ? "Edit page" : "Create page"}
              </h2>
            </div>
            <div className="flex gap-3">
              <button
                onClick={savePage}
                className="rounded-2xl bg-foreground px-4 py-3 text-sm font-bold text-background"
              >
                Save Page
              </button>
              {pageId ? (
                <button
                  onClick={removeCurrentPage}
                  className="rounded-2xl border border-red-400/30 px-4 py-3 text-sm font-bold text-red-400"
                >
                  Delete
                </button>
              ) : null}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Title">
              <input
                value={pageForm.title}
                onChange={(event) =>
                  setPageForm((current) => ({ ...current, title: event.target.value }))
                }
                className="field-input"
              />
            </Field>
            <Field label="Slug">
              <input
                value={pageForm.slug}
                onChange={(event) =>
                  setPageForm((current) => ({ ...current, slug: event.target.value }))
                }
                className="field-input"
              />
            </Field>
            <Field label="Hero Title">
              <input
                value={pageForm.heroTitle}
                onChange={(event) =>
                  setPageForm((current) => ({
                    ...current,
                    heroTitle: event.target.value,
                  }))
                }
                className="field-input"
              />
            </Field>
            <Field label="Status">
              <select
                value={pageForm.status}
                onChange={(event) =>
                  setPageForm((current) => ({
                    ...current,
                    status: event.target.value as CMSPage["status"],
                  }))
                }
                className="field-input"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
            </Field>
          </div>

          <Field label="Summary">
            <textarea
              value={pageForm.summary}
              onChange={(event) =>
                setPageForm((current) => ({ ...current, summary: event.target.value }))
              }
              rows={4}
              className="field-input"
            />
          </Field>

          <Field label="Hero Description">
            <textarea
              value={pageForm.heroDescription}
              onChange={(event) =>
                setPageForm((current) => ({
                  ...current,
                  heroDescription: event.target.value,
                }))
              }
              rows={4}
              className="field-input"
            />
          </Field>

          <div className="grid gap-4 md:grid-cols-2">
            <Field label="SEO Title">
              <input
                value={pageForm.seoTitle}
                onChange={(event) =>
                  setPageForm((current) => ({
                    ...current,
                    seoTitle: event.target.value,
                  }))
                }
                className="field-input"
              />
            </Field>
            <Field label="SEO Keywords">
              <input
                value={pageForm.seoKeywords.join(", ")}
                onChange={(event) =>
                  setPageForm((current) => ({
                    ...current,
                    seoKeywords: normalizeList(event.target.value),
                  }))
                }
                className="field-input"
              />
            </Field>
          </div>

          <Field label="SEO Description">
            <textarea
              value={pageForm.seoDescription}
              onChange={(event) =>
                setPageForm((current) => ({
                  ...current,
                  seoDescription: event.target.value,
                }))
              }
              rows={4}
              className="field-input"
            />
          </Field>
        </section>
      </div>

      <div className="grid gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
        <section className="rounded-3xl border border-foreground/10 bg-background/80 p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-mono uppercase tracking-[0.2em] text-accent">
                Sections
              </p>
              <h2 className="mt-2 text-2xl font-black tracking-tight">
                Dynamic builder
              </h2>
            </div>
            <button
              onClick={() => selectSection(null)}
              className="rounded-2xl border border-foreground/10 px-4 py-2 text-xs font-bold uppercase tracking-widest text-foreground/70"
            >
              New
            </button>
          </div>
          <div className="mt-5 space-y-3">
            {pageSections.map((section) => (
              <button
                key={section.id}
                onClick={() => selectSection(section)}
                className={`w-full rounded-2xl border p-4 text-left transition-colors ${
                  sectionId === section.id
                    ? "border-accent/30 bg-accent/10"
                    : "border-foreground/10 bg-foreground/5"
                }`}
              >
                <p className="text-xs font-mono uppercase tracking-[0.2em] text-foreground/50">
                  Order {section.order}
                </p>
                <h3 className="mt-2 text-lg font-bold">{section.name}</h3>
                <p className="mt-2 text-sm text-foreground/60">
                  {section.schema.length} fields
                </p>
              </button>
            ))}
          </div>
        </section>

        <section className="space-y-6 rounded-3xl border border-foreground/10 bg-background/80 p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-mono uppercase tracking-[0.2em] text-accent">
                Section Editor
              </p>
              <h2 className="mt-2 text-3xl font-black tracking-tight">
                {sectionId ? "Edit section" : "Create section"}
              </h2>
            </div>
            <div className="flex gap-3">
              <button
                onClick={saveSection}
                className="rounded-2xl bg-foreground px-4 py-3 text-sm font-bold text-background"
              >
                Save Section
              </button>
              {sectionId ? (
                <button
                  onClick={removeCurrentSection}
                  className="rounded-2xl border border-red-400/30 px-4 py-3 text-sm font-bold text-red-400"
                >
                  Delete
                </button>
              ) : null}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Section Name">
              <input
                value={sectionForm.name}
                onChange={(event) =>
                  setSectionForm((current) => ({ ...current, name: event.target.value }))
                }
                className="field-input"
              />
            </Field>
            <Field label="Slug">
              <input
                value={sectionForm.slug}
                onChange={(event) =>
                  setSectionForm((current) => ({ ...current, slug: event.target.value }))
                }
                className="field-input"
              />
            </Field>
            <Field label="Page">
              <select
                value={sectionForm.pageId || ""}
                onChange={(event) =>
                  setSectionForm((current) => ({
                    ...current,
                    pageId: event.target.value || null,
                  }))
                }
                className="field-input"
              >
                <option value="">Unassigned</option>
                {pages.map((page) => (
                  <option key={page.id} value={page.id}>
                    {page.title}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Order">
              <input
                type="number"
                value={sectionForm.order}
                onChange={(event) =>
                  setSectionForm((current) => ({
                    ...current,
                    order: Number(event.target.value || 0),
                  }))
                }
                className="field-input"
              />
            </Field>
          </div>

          <div className="rounded-3xl border border-foreground/10 bg-foreground/5 p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-mono uppercase tracking-[0.2em] text-accent">
                  Schema
                </p>
                <h3 className="mt-2 text-xl font-black tracking-tight">
                  Custom fields
                </h3>
              </div>
              <button
                onClick={addSchemaField}
                className="rounded-2xl border border-foreground/10 px-4 py-2 text-xs font-bold uppercase tracking-widest text-foreground/70"
              >
                Add Field
              </button>
            </div>
            <div className="mt-5 space-y-4">
              {sectionForm.schema.map((field) => (
                <div
                  key={field.id}
                  className="grid gap-3 rounded-2xl border border-foreground/10 bg-background p-4 lg:grid-cols-[1fr_1fr_140px_auto]"
                >
                  <input
                    value={field.label}
                    onChange={(event) =>
                      updateSchemaField(field.id, { label: event.target.value })
                    }
                    placeholder="Label"
                    className="field-input"
                  />
                  <input
                    value={field.key}
                    onChange={(event) =>
                      updateSchemaField(field.id, { key: event.target.value })
                    }
                    placeholder="field_key"
                    className="field-input"
                  />
                  <select
                    value={field.type}
                    onChange={(event) =>
                      updateSchemaField(field.id, {
                        type: event.target.value as CMSSectionField["type"],
                      })
                    }
                    className="field-input"
                  >
                    <option value="text">Text</option>
                    <option value="textarea">Textarea</option>
                    <option value="richtext">Rich Text</option>
                    <option value="image">Image</option>
                    <option value="url">URL</option>
                    <option value="number">Number</option>
                    <option value="boolean">Boolean</option>
                  </select>
                  <button
                    onClick={() => removeSchemaField(field.id)}
                    className="rounded-2xl border border-red-400/30 px-4 py-3 text-sm font-semibold text-red-400"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-foreground/10 bg-foreground/5 p-5">
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-accent">
              Content
            </p>
            <div className="mt-5 space-y-4">
              {sectionForm.schema.length ? (
                sectionForm.schema.map((field) => (
                  <Field key={field.id} label={field.label}>
                    {renderField(field, sectionForm.content[field.key], (value) =>
                      setSectionForm((current) => ({
                        ...current,
                        content: {
                          ...current.content,
                          [field.key]: value,
                        },
                      }))
                    )}
                  </Field>
                ))
              ) : (
                <p className="text-sm text-foreground/60">
                  Add schema fields first, then fill the section content here.
                </p>
              )}
            </div>
          </div>
        </section>
      </div>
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

function renderField(
  field: CMSSectionField,
  value: string | number | boolean | null | undefined,
  onChange: (value: string | number | boolean | null) => void,
) {
  if (field.type === "textarea" || field.type === "richtext") {
    return (
      <textarea
        value={String(value || "")}
        onChange={(event) => onChange(event.target.value)}
        rows={field.type === "richtext" ? 8 : 4}
        className="field-input"
      />
    );
  }

  if (field.type === "number") {
    return (
      <input
        type="number"
        value={String(value ?? 0)}
        onChange={(event) => onChange(Number(event.target.value || 0))}
        className="field-input"
      />
    );
  }

  if (field.type === "boolean") {
    return (
      <select
        value={String(Boolean(value))}
        onChange={(event) => onChange(event.target.value === "true")}
        className="field-input"
      >
        <option value="true">True</option>
        <option value="false">False</option>
      </select>
    );
  }

  return (
    <input
      type={field.type === "image" || field.type === "url" ? "url" : "text"}
      value={String(value || "")}
      onChange={(event) => onChange(event.target.value)}
      className="field-input"
    />
  );
}

function normalizeList(value: string) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function toEditablePage(page: CMSPage): Omit<CMSPage, "id" | "createdAt" | "updatedAt"> {
  return {
    title: page.title,
    slug: page.slug,
    summary: page.summary,
    status: page.status,
    seoTitle: page.seoTitle,
    seoDescription: page.seoDescription,
    seoKeywords: page.seoKeywords,
    heroTitle: page.heroTitle,
    heroDescription: page.heroDescription,
  };
}
