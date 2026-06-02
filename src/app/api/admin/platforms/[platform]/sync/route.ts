import { NextResponse } from "next/server";

import { getAdminSession } from "@/lib/social-hub/auth";
import { syncPlatform } from "@/lib/social-hub/service";
import { PlatformKey } from "@/lib/social-hub/types";

const validPlatforms: PlatformKey[] = ["github", "linkedin", "meta", "x"];

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ platform: string }> },
) {
  const session = await getAdminSession();

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { platform } = await params;

  if (!validPlatforms.includes(platform as PlatformKey)) {
    return NextResponse.json({ error: "Unsupported platform" }, { status: 400 });
  }

  try {
    const result = await syncPlatform(platform as PlatformKey);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Sync failed" },
      { status: 500 },
    );
  }
}
