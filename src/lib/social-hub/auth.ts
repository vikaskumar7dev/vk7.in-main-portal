import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { signPayload, verifyPayload } from "@/lib/social-hub/crypto";

const SESSION_COOKIE = "vk_admin_session";

interface AdminSession {
  username: string;
  issuedAt: string;
}

export async function createAdminSession(username: string) {
  const token = signPayload({
    username,
    issuedAt: new Date().toISOString(),
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}

export async function clearAdminSession() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export async function getAdminSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;

  return verifyPayload<AdminSession>(token);
}

export async function requireAdminSession() {
  const session = await getAdminSession();

  if (!session) {
    redirect("/admin/login");
  }

  return session;
}

export function validateAdminCredentials(username: string, password: string) {
  return (
    username === (process.env.ADMIN_USERNAME || "vikaskumar7dev") &&
    password === (process.env.ADMIN_PASSWORD || "Vprj@82854458801")
  );
}

