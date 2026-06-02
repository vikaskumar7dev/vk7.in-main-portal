import { NextResponse } from "next/server";

import { clearAdminSession } from "@/lib/social-hub/auth";

export async function POST() {
  await clearAdminSession();
  return NextResponse.json({ ok: true });
}

