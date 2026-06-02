import { notFound } from "next/navigation";
import type { Metadata } from "next";

import { getPageBySlug, listPublishedSectionsForPage } from "@/lib/flat-file-cms/service";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPageBySlug(slug);

  if (!page) {
    return { title: "Content Page Not Found" };
  }

  return {
    title: page.seoTitle || page.title,
    description: page.seoDescription || page.summary,
  };
}

export default async function CMSContentPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = await getPageBySlug(slug);

  if (!page || page.status !== "published") {
    notFound();
  }

  const sections = await listPublishedSectionsForPage(page.id);

  return (
    <div className="mx-auto max-w-6xl px-6 py-32 text-foreground md:px-12">
      <header className="rounded-[2.5rem] border border-foreground/10 bg-background/80 p-8 shadow-sm">
        <p className="text-xs font-mono uppercase tracking-[0.2em] text-accent">
          Dynamic CMS Page
        </p>
        <h1 className="mt-3 text-5xl font-black tracking-tight">{page.heroTitle}</h1>
        <p className="mt-4 max-w-3xl text-lg leading-8 text-foreground/68">
          {page.heroDescription || page.summary}
        </p>
      </header>

      <div className="mt-12 space-y-8">
        {sections.map((section) => (
          <section
            key={section.id}
            className="rounded-[2rem] border border-foreground/10 bg-background/80 p-8 shadow-sm"
          >
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-accent">
              {section.name}
            </p>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {section.schema.map((field) => (
                <div key={field.id} className="rounded-2xl border border-foreground/10 bg-foreground/5 p-4">
                  <p className="text-xs font-mono uppercase tracking-[0.18em] text-foreground/45">
                    {field.label}
                  </p>
                  <p className="mt-3 whitespace-pre-wrap text-base leading-7 text-foreground/78">
                    {String(section.content[field.key] ?? "")}
                  </p>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
