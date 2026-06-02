import { NextResponse } from "next/server";

import { getAdminSession } from "@/lib/social-hub/auth";
import { listShowcaseItems } from "@/lib/social-hub/repository";

export async function GET() {
  const session = await getAdminSession();

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json(await listShowcaseItems());
}

