"use client";

import { useRouter } from "next/navigation";

export default function AdminLogoutButton() {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <button
      onClick={handleLogout}
      className="rounded-xl border border-foreground/10 px-3 py-2 text-xs font-mono uppercase tracking-widest text-foreground/70 transition-colors hover:border-accent hover:text-accent"
    >
      Logout
    </button>
  );
}

