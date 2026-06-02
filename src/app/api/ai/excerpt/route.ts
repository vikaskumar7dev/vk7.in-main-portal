import { NextResponse } from "next/server";

import { handleCMSRouteError, requireCMSAdmin } from "@/lib/flat-file-cms/api";
import { generateExcerptFromContent } from "@/lib/flat-file-cms/gemini";

export async function POST(request: Request) {
  try {
    await requireCMSAdmin();
    const { title, content } = await request.json();
    const excerpt = await generateExcerptFromContent(
      String(title || ""),
      String(content || ""),
    );
    return NextResponse.json({ excerpt });
  } catch (error) {
    return handleCMSRouteError(error);
  }
}
