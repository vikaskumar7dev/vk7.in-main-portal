import { NextResponse } from "next/server";

import { getPublicHubData } from "@/lib/social-hub/public-content";

export async function GET() {
  const data = await getPublicHubData();
  return NextResponse.json(data);
}
