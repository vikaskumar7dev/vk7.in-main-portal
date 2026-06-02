/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { type ReactNode, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import {
  Activity,
  ArrowRight,
  BrainCircuit,
  Database,
  Layers3,
  Menu,
  Moon,
  Shield,
  Sparkles,
  Sun,
  X,
} from "lucide-react";

import AiChatModal from "../AiChatModal";

type MenuItem = {
  title: string;
  description: string;
  href: string;
  icon: ReactNode;
};

type NavItem = {
  label: string;
  href: string;
  menu?: MenuItem[];
};

const navItems: NavItem[] = [
  { label: "Home", href: "/" },
  {
    label: "Ecosystems",
    href: "/ecosystems",
    menu: [
      {
        title: "Operating Products",
        description: "Connected products and ecosystem stories shaped from showcase data.",
        href: "/ecosystems#product-ecosystems",
        icon: <Layers3 size={16} />,
      },
      {
        title: "Delivery Layers",
        description: "Public experience, admin control, and backend delivery working together.",
        href: "/ecosystems#delivery-layers",
        icon: <Database size={16} />,
      },
      {
        title: "Connected Signals",
        description: "Profile and channel signals normalized into one portfolio narrative.",
        href: "/ecosystems#connected-signals",
        icon: <Activity size={16} />,
      },
    ],
  },
  { label: "Projects", href: "/projects" },
  {
    label: "AI Core",
    href: "/ai-core",
    menu: [
      {
        title: "AI Runtime",
        description: "Assistant, automation, and context modules ready for expansion.",
        href: "/ai-core#ai-runtime",
        icon: <BrainCircuit size={16} />,
      },
      {
        title: "Integration Channels",
        description: "Platform signals routed into AI-aware experiences and future workflows.",
        href: "/ai-core#integration-channels",
        icon: <Layers3 size={16} />,
      },
      {
        title: "Guardrails",
        description: "Security, curation, and observability wrapped around the intelligence layer.",
        href: "/ai-core#guardrails",
        icon: <Shield size={16} />,
      },
    ],
  },
  { label: "Platform Hub", href: "/platform-hub" },
  { label: "Contact", href: "/#contact" },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  const [basePath] = href.split("#");
  if (!basePath) return pathname === "/";
  return pathname === basePath;
}

function DesktopDropdown({ items }: { items: MenuItem[] }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.98 }}
      transition={{ duration: 0.18 }}
      className="absolute left-1/2 top-full z-30 mt-4 w-[34rem] -translate-x-1/2 overflow-hidden rounded-[2rem] border border-foreground/10 bg-background/90 p-4 shadow-[0_25px_80px_rgba(2,6,23,0.18)] backdrop-blur-2xl"
    >
      <div className="grid gap-3">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="group rounded-[1.4rem] border border-foreground/10 bg-foreground/5 p-4 transition-colors duration-300 hover:border-accent/30 hover:bg-background"
          >
            <div className="flex items-start gap-4">
              <div className="rounded-2xl border border-foreground/10 bg-background p-3 text-accent">
                {item.icon}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-sm font-black uppercase tracking-[0.16em] text-foreground">
                    {item.title}
                  </h3>
                  <ArrowRight
                    size={14}
                    className="shrink-0 text-foreground/35 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-accent"
                  />
                </div>
                <p className="mt-2 text-sm leading-6 text-foreground/65">
                  {item.description}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </motion.div>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    setMounted(true);

    const onScroll = () => setIsScrolled(window.scrollY > 16);
    onScroll();

    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setIsMobileOpen(false);
    setActiveMenu(null);
  }, [pathname]);

  const statusLabel = useMemo(
    () => (pathname === "/" ? "Portfolio online" : "Module route active"),
    [pathname],
  );

  return (
    <>
      <motion.header
        initial={{ opacity: 0, y: -24 }}
        animate={{ opacity: 1, y: 0 }}
        className={`fixed inset-x-0 top-0 z-50 flex justify-center px-4 transition-all duration-500 ${
          isScrolled ? "pt-4" : "pt-6"
        }`}
      >
        <div
          className={`relative flex w-full max-w-[92rem] items-center justify-between rounded-full border px-4 py-3 transition-all duration-500 md:px-6 ${
            isScrolled
              ? "border-foreground/10 bg-background/78 shadow-[0_15px_55px_rgba(2,6,23,0.12)] backdrop-blur-2xl"
              : "border-transparent bg-background/35 backdrop-blur-md"
          }`}
        >
          <Link
            href="/"
            className="group relative flex items-center gap-3 rounded-full px-2 py-1"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-accent/20 bg-accent/10 text-accent">
              <Sparkles size={16} />
            </div>
            <div className="hidden sm:block">
              <div className="text-sm font-black uppercase tracking-[0.2em] text-foreground">
                Vikas Kumar
              </div>
              <div className="text-[10px] font-mono uppercase tracking-[0.22em] text-foreground/45">
                Unified Portfolio OS
              </div>
            </div>
          </Link>

          <div
            className="relative hidden items-center gap-1 rounded-full border border-foreground/10 bg-foreground/5 p-1.5 lg:flex"
            onMouseLeave={() => setActiveMenu(null)}
          >
            {navItems.map((item) => {
              const active = isActive(pathname, item.href);

              return (
                <div
                  key={item.label}
                  className="relative"
                  onMouseEnter={() =>
                    setActiveMenu(item.menu ? item.label : null)
                  }
                >
                  <Link
                    href={item.href}
                    className={`relative inline-flex items-center rounded-full px-4 py-2 text-[11px] font-mono font-bold uppercase tracking-[0.2em] transition-colors duration-300 ${
                      active
                        ? "text-accent"
                        : "text-foreground/65 hover:text-foreground"
                    }`}
                  >
                    {active ? <HoverPill /> : null}
                    <span className="relative z-10">{item.label}</span>
                  </Link>

                  <AnimatePresence>
                    {item.menu && activeMenu === item.label ? (
                      <DesktopDropdown items={item.menu} />
                    ) : null}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          <div className="hidden items-center gap-3 md:flex">
            <div className="hidden items-center gap-2 rounded-full border border-foreground/10 bg-background/70 px-3 py-2 xl:flex">
              <Activity size={12} className="text-emerald-500" />
              <span className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-foreground/55">
                {statusLabel}
              </span>
            </div>

            <Link
              href="/admin"
              className="hidden rounded-full border border-foreground/10 bg-foreground/5 px-4 py-2 text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-foreground/70 transition-colors duration-300 hover:border-accent hover:text-accent lg:inline-flex"
            >
              Admin
            </Link>

            {mounted ? (
              <button
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                className="rounded-full border border-foreground/10 bg-background/70 p-2.5 text-foreground/65 transition-colors duration-300 hover:text-accent"
                aria-label="Toggle theme"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={theme}
                    initial={{ opacity: 0, rotate: -45, y: -6 }}
                    animate={{ opacity: 1, rotate: 0, y: 0 }}
                    exit={{ opacity: 0, rotate: 45, y: 6 }}
                    transition={{ duration: 0.18 }}
                  >
                    {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
                  </motion.div>
                </AnimatePresence>
              </button>
            ) : null}

            <button
              onClick={() => setIsAiOpen(true)}
              className="group inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-[10px] font-mono font-black uppercase tracking-[0.22em] text-background transition-transform duration-300 hover:-translate-y-0.5"
            >
              <BrainCircuit size={15} />
              Open AI
            </button>
          </div>

          <button
            className="rounded-full border border-foreground/10 bg-background/80 p-2.5 text-foreground md:hidden"
            onClick={() => setIsMobileOpen((value) => !value)}
            aria-label="Toggle navigation"
          >
            {isMobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>

          <motion.div
            className="absolute inset-x-8 bottom-0 h-px origin-left bg-gradient-to-r from-accent via-accent-secondary to-transparent"
            style={{ scaleX }}
          />
        </div>
      </motion.header>

      <AnimatePresence>
        {isMobileOpen ? (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="fixed inset-x-4 top-24 z-40 rounded-[2rem] border border-foreground/10 bg-background/92 p-5 shadow-[0_25px_80px_rgba(2,6,23,0.18)] backdrop-blur-2xl md:hidden"
          >
            <div className="space-y-2">
              {navItems.map((item) => (
                <div
                  key={item.label}
                  className="rounded-[1.5rem] border border-foreground/10 bg-foreground/5 p-3"
                >
                  <Link
                    href={item.href}
                    className={`flex items-center justify-between gap-3 rounded-2xl px-2 py-2 text-sm font-black uppercase tracking-[0.16em] ${
                      isActive(pathname, item.href)
                        ? "text-accent"
                        : "text-foreground"
                    }`}
                  >
                    <span>{item.label}</span>
                    <ArrowRight size={16} className="text-foreground/35" />
                  </Link>
                  {item.menu ? (
                    <div className="mt-2 grid gap-2">
                      {item.menu.map((entry) => (
                        <Link
                          key={entry.href}
                          href={entry.href}
                          className="rounded-2xl bg-background/70 px-4 py-3 text-sm text-foreground/68"
                        >
                          <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-accent">
                            {entry.title}
                          </span>
                          <span className="mt-1 block leading-6">
                            {entry.description}
                          </span>
                        </Link>
                      ))}
                    </div>
                  ) : null}
                </div>
              ))}
            </div>

            <div className="mt-4 flex items-center gap-3">
              <Link
                href="/admin"
                className="flex-1 rounded-full border border-foreground/10 bg-foreground/5 px-4 py-3 text-center text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-foreground/70"
              >
                Admin
              </Link>
              <button
                onClick={() => {
                  setIsAiOpen(true);
                  setIsMobileOpen(false);
                }}
                className="flex-1 rounded-full bg-foreground px-4 py-3 text-[10px] font-mono font-black uppercase tracking-[0.2em] text-background"
              >
                Open AI
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <AiChatModal isOpen={isAiOpen} onClose={() => setIsAiOpen(false)} />
    </>
  );
}

function HoverPill() {
  return (
    <motion.span
      layoutId="nav-pill"
      className="absolute inset-0 rounded-full border border-accent/20 bg-accent/10"
      transition={{ type: "spring", stiffness: 280, damping: 28 }}
    />
  );
}
