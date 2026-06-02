import { NextResponse } from "next/server";

import { getPublicSiteData } from "@/lib/social-hub/service";

export async function GET() {
  return NextResponse.json(await getPublicSiteData());
}

