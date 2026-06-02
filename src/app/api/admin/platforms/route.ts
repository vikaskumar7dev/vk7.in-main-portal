import { NextResponse } from "next/server";

import { getAdminPlatforms } from "@/lib/social-hub/service";
import { getAdminSession } from "@/lib/social-hub/auth";

export async function GET() {
  const session = await getAdminSession();

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json(await getAdminPlatforms());
}

