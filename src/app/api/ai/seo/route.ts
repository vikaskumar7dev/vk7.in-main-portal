import { NextResponse } from "next/server";

import { handleCMSRouteError, requireCMSAdmin } from "@/lib/flat-file-cms/api";
import { generateSEOFromContent } from "@/lib/flat-file-cms/gemini";

export async function POST(request: Request) {
  try {
    await requireCMSAdmin();
    const { title, content } = await request.json();
    const result = await generateSEOFromContent(
      String(title || ""),
      String(content || ""),
    );
    return NextResponse.json(result);
  } catch (error) {
    return handleCMSRouteError(error);
  }
}
