import Link from "next/link";
import type { Metadata } from "next";

import { listPublishedBlogs } from "@/lib/flat-file-cms/service";

export const metadata: Metadata = {
  title: "Blog",
  description: "Flat-file CMS blog posts generated and managed inside the Vikas Kumar project.",
};

export default async function BlogIndexPage() {
  const blogs = await listPublishedBlogs();

  return (
    <div className="mx-auto max-w-5xl px-6 py-32 text-foreground md:px-12">
      <div className="mb-12">
        <p className="text-xs font-mono uppercase tracking-[0.2em] text-accent">
          CMS Blog
        </p>
        <h1 className="mt-3 text-5xl font-black tracking-tight">Published articles</h1>
      </div>

      <div className="grid gap-6">
        {blogs.length ? (
          blogs.map((blog) => (
            <article
              key={blog.id}
              className="rounded-3xl border border-foreground/10 bg-background/80 p-6 shadow-sm"
            >
              <p className="text-xs font-mono uppercase tracking-[0.2em] text-foreground/50">
                {blog.publishedAt
                  ? new Date(blog.publishedAt).toLocaleDateString()
                  : "Draft timestamp unavailable"}
              </p>
              <h2 className="mt-3 text-3xl font-black tracking-tight">
                <Link href={`/blog/${blog.slug}`}>{blog.title}</Link>
              </h2>
              <p className="mt-4 text-sm leading-7 text-foreground/68">
                {blog.excerpt}
              </p>
            </article>
          ))
        ) : (
          <div className="rounded-3xl border border-dashed border-foreground/20 bg-background/80 p-6 text-sm text-foreground/60">
            No published posts yet.
          </div>
        )}
      </div>
    </div>
  );
}
