import { NextResponse } from "next/server";

import { getAdminSession } from "@/lib/social-hub/auth";
import { patchShowcaseItem } from "@/lib/social-hub/service";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getAdminSession();

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { id } = await params;
  const item = await patchShowcaseItem(Number(id), body);

  return NextResponse.json(item);
}

