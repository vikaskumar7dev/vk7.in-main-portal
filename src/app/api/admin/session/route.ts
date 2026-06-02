import { NextResponse } from "next/server";

import {
  ensureFlatFileCMSReady,
  validateCMSCredentials,
} from "@/lib/flat-file-cms/service";
import { createAdminSession } from "@/lib/social-hub/auth";

function isLoginPayload(
  value: unknown,
): value is { username: string; password: string } {
  if (!value || typeof value !== "object") {
    return false;
  }

  const { username, password } = value as Record<string, unknown>;
  return typeof username === "string" && typeof password === "string";
}

export async function POST(request: Request) {
  try {
    const payload = await request.json();

    if (!isLoginPayload(payload)) {
      return NextResponse.json(
        { error: "Username and password are required." },
        { status: 400 },
      );
    }

    const username = payload.username.trim();
    const password = payload.password;

    if (!username || !password) {
      return NextResponse.json(
        { error: "Username and password are required." },
        { status: 400 },
      );
    }

    await ensureFlatFileCMSReady();
    const cmsUser = await validateCMSCredentials(username, password);

    if (!cmsUser) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    await createAdminSession(cmsUser.username);

    return NextResponse.json({ ok: true, username: cmsUser.username });
  } catch (error) {
    console.error("Admin session login failed:", error);

    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { error: "Invalid request body." },
        { status: 400 },
      );
    }

    return NextResponse.json(
      { error: "Unable to start admin session." },
      { status: 500 },
    );
  }
}
