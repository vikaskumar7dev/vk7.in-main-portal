import Link from "next/link";

import AdminLogoutButton from "@/components/admin/AdminLogoutButton";
import { requireAdminSession } from "@/lib/social-hub/auth";

const navItems = [
  { href: "/admin/cms", label: "CMS Dashboard" },
  { href: "/admin/cms/blogs", label: "Blogs" },
  { href: "/admin/cms/pages", label: "Pages & Sections" },
  { href: "/admin/cms/media", label: "Media" },
  { href: "/admin/cms/settings", label: "Settings" },
  { href: "/admin/platforms", label: "Platform Sync" },
  { href: "/admin/content", label: "Hub Content" },
  { href: "/admin/showcase", label: "Showcase" },
  { href: "/admin/logs", label: "Sync Logs" },
];

export default async function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const session = await requireAdminSession();

  return (
    <div className="min-h-screen bg-background px-6 py-24 text-foreground">
      <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="rounded-3xl border border-foreground/10 bg-background/80 p-5 shadow-sm">
          <div className="mb-6 border-b border-foreground/10 pb-4">
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-accent">Admin Hub</p>
            <h1 className="mt-2 text-2xl font-black tracking-tight">Content + Platform Control Center</h1>
            <p className="mt-2 text-sm text-foreground/60">Signed in as {session.username}</p>
          </div>
          <nav className="space-y-2">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="block rounded-2xl border border-transparent px-4 py-3 text-sm font-semibold text-foreground/70 transition-colors hover:border-foreground/10 hover:bg-foreground/5 hover:text-accent"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="mt-6 pt-4">
            <AdminLogoutButton />
          </div>
        </aside>
        <div className="space-y-6">{children}</div>
      </div>
    </div>
  );
}

