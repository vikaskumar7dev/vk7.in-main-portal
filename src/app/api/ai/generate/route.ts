import { NextResponse } from "next/server";

import { handleCMSRouteError, requireCMSAdmin } from "@/lib/flat-file-cms/api";
import { generateCMSDraft } from "@/lib/flat-file-cms/gemini";

export async function POST(request: Request) {
  try {
    await requireCMSAdmin();
    const { prompt } = await request.json();
    const result = await generateCMSDraft(String(prompt || ""));
    return NextResponse.json(result);
  } catch (error) {
    return handleCMSRouteError(error);
  }
}
