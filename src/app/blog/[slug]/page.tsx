import { notFound } from "next/navigation";
import type { Metadata } from "next";
import ReactMarkdown from "react-markdown";

import { getBlogBySlug } from "@/lib/flat-file-cms/service";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const blog = await getBlogBySlug(slug);

  if (!blog) {
    return { title: "Blog Not Found" };
  }

  return {
    title: blog.seoTitle || blog.title,
    description: blog.seoDescription || blog.excerpt,
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const blog = await getBlogBySlug(slug);

  if (!blog || blog.status !== "published") {
    notFound();
  }

  return (
    <article className="mx-auto max-w-4xl px-6 py-32 text-foreground md:px-12">
      <p className="text-xs font-mono uppercase tracking-[0.2em] text-accent">
        CMS Article
      </p>
      <h1 className="mt-4 text-5xl font-black tracking-tight">{blog.title}</h1>
      <p className="mt-4 text-lg leading-8 text-foreground/65">{blog.excerpt}</p>

      {blog.featuredImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={blog.featuredImage}
          alt={blog.featuredImageAlt || blog.title}
          className="mt-8 w-full rounded-3xl border border-foreground/10 object-cover"
        />
      ) : null}

      <div className="prose prose-slate mt-10 max-w-none dark:prose-invert">
        <ReactMarkdown>{blog.content}</ReactMarkdown>
      </div>
    </article>
  );
}
