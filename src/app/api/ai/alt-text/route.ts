import { NextResponse } from "next/server";

import { handleCMSRouteError, requireCMSAdmin } from "@/lib/flat-file-cms/api";
import { generateAltTextFromImage } from "@/lib/flat-file-cms/gemini";

export async function POST(request: Request) {
  try {
    await requireCMSAdmin();
    const { mimeType, base64Data, context } = await request.json();
    const altText = await generateAltTextFromImage({
      mimeType: String(mimeType || "image/png"),
      base64Data: String(base64Data || ""),
      context: typeof context === "string" ? context : undefined,
    });
    return NextResponse.json({ altText });
  } catch (error) {
    return handleCMSRouteError(error);
  }
}
