import { NextResponse } from "next/server";

import { handleCMSRouteError, requireCMSAdmin } from "@/lib/flat-file-cms/api";
import { createPage, listPages } from "@/lib/flat-file-cms/service";

export async function GET() {
  try {
    const pages = await listPages();
    return NextResponse.json(pages);
  } catch (error) {
    return handleCMSRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireCMSAdmin();
    const payload = await request.json();
    const page = await createPage({
      title: payload.title || "Untitled Page",
      summary: payload.summary || "",
      status: payload.status || "draft",
      seoTitle: payload.seoTitle || payload.title || "Untitled Page",
      seoDescription: payload.seoDescription || "",
      seoKeywords: Array.isArray(payload.seoKeywords) ? payload.seoKeywords : [],
      heroTitle: payload.heroTitle || payload.title || "Untitled Page",
      heroDescription: payload.heroDescription || "",
      slug: payload.slug,
    });

    return NextResponse.json(page, { status: 201 });
  } catch (error) {
    return handleCMSRouteError(error);
  }
}
