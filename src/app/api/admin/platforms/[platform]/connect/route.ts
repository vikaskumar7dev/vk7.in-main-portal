import { NextResponse } from "next/server";

import { getAdminSession } from "@/lib/social-hub/auth";
import { connectPlatform } from "@/lib/social-hub/service";
import { PlatformKey } from "@/lib/social-hub/types";

const validPlatforms: PlatformKey[] = ["github", "linkedin", "meta", "x"];

export async function POST(
  request: Request,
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

  const body = await request.json();
  const metadata = body.metadataJson ? JSON.parse(body.metadataJson) : body.metadata || {};

  const account = await connectPlatform(platform as PlatformKey, {
    identifier: body.identifier || null,
    accessToken: body.accessToken || null,
    refreshToken: body.refreshToken || null,
    metadata,
  });

  return NextResponse.json(account);
}
