import { NextResponse } from "next/server";

import { handleCMSRouteError, requireCMSAdmin } from "@/lib/flat-file-cms/api";
import { createSection, listSections } from "@/lib/flat-file-cms/service";

export async function GET() {
  try {
    const sections = await listSections();
    return NextResponse.json(sections);
  } catch (error) {
    return handleCMSRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireCMSAdmin();
    const payload = await request.json();
    const section = await createSection({
      name: payload.name || "Untitled Section",
      pageId: payload.pageId || null,
      order: Number(payload.order || 0),
      status: payload.status || "draft",
      schema: Array.isArray(payload.schema) ? payload.schema : [],
      content:
        payload.content && typeof payload.content === "object"
          ? payload.content
          : {},
      slug: payload.slug,
    });

    return NextResponse.json(section, { status: 201 });
  } catch (error) {
    return handleCMSRouteError(error);
  }
}
