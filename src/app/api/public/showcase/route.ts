import { NextResponse } from "next/server";

import { listShowcaseItems } from "@/lib/social-hub/repository";

export async function GET() {
  return NextResponse.json(await listShowcaseItems(true));
}

