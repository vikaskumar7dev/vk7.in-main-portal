import { NextResponse } from "next/server";

import { handleCMSRouteError } from "@/lib/flat-file-cms/api";
import { listMedia } from "@/lib/flat-file-cms/service";

export async function GET() {
  try {
    const media = await listMedia();
    return NextResponse.json(media);
  } catch (error) {
    return handleCMSRouteError(error);
  }
}
