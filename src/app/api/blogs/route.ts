import { NextResponse } from "next/server";

import { handleCMSRouteError, requireCMSAdmin } from "@/lib/flat-file-cms/api";
import { createBlog, ensureFlatFileCMSReady, listBlogs } from "@/lib/flat-file-cms/service";

export async function GET() {
  try {
    await ensureFlatFileCMSReady();
    const blogs = await listBlogs();
    return NextResponse.json(blogs);
  } catch (error) {
    return handleCMSRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireCMSAdmin();
    const payload = await request.json();
    const blog = await createBlog({
      title: payload.title || "Untitled Blog",
      excerpt: payload.excerpt || "",
      content: payload.content || "",
      status: payload.status || "draft",
      featuredImage: payload.featuredImage || null,
      featuredImageAlt: payload.featuredImageAlt || null,
      seoTitle: payload.seoTitle || payload.title || "Untitled Blog",
      seoDescription: payload.seoDescription || "",
      seoKeywords: Array.isArray(payload.seoKeywords) ? payload.seoKeywords : [],
      tags: Array.isArray(payload.tags) ? payload.tags : [],
      authorId: payload.authorId || null,
      publishedAt: payload.publishedAt || null,
      slug: payload.slug,
    });

    return NextResponse.json(blog, { status: 201 });
  } catch (error) {
    return handleCMSRouteError(error);
  }
}
