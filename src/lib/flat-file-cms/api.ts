import { NextResponse } from "next/server";

import { requireAdminSession } from "@/lib/social-hub/auth";

export function handleCMSRouteError(error: unknown) {
  const message =
    error instanceof Error ? error.message : "Unexpected CMS route error.";

  return NextResponse.json({ error: message }, { status: 400 });
}

export async function requireCMSAdmin() {
  await requireAdminSession();
}
