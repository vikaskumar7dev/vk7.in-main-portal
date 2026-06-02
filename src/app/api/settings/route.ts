import { NextResponse } from "next/server";

import { handleCMSRouteError, requireCMSAdmin } from "@/lib/flat-file-cms/api";
import { getSettings, updateSettings } from "@/lib/flat-file-cms/service";

export async function GET() {
  try {
    const settings = await getSettings();
    return NextResponse.json(settings);
  } catch (error) {
    return handleCMSRouteError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    await requireCMSAdmin();
    const payload = await request.json();
    const settings = await updateSettings(payload);
    return NextResponse.json(settings);
  } catch (error) {
    return handleCMSRouteError(error);
  }
}
