"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, BrainCircuit, Database, Layers3, Rocket } from "lucide-react";

import { usePortfolioData } from "@/components/data/PortfolioDataProvider";
import { buildPublicHubData } from "@/lib/social-hub/hub-content";
import { HubPageKey } from "@/lib/social-hub/types";

function getIcon(slug: HubPageKey) {
  switch (slug) {
    case "ecosystems":
      return <Layers3 size={20} />;
    case "projects":
      return <Rocket size={20} />;
    case "ai-core":
      return <BrainCircuit size={20} />;
    case "platform-hub":
      return <Database size={20} />;
    default:
      return <Layers3 size={20} />;
  }
}

export default function ModuleDirectory() {
  const { data } = usePortfolioData();
  const hubData = buildPublicHubData(data);

  return (
    <section className="relative z-10 px-6 py-24 md:px-12 lg:px-20">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
          <div>
            <p className="text-[10px] font-mono font-bold uppercase tracking-[0.24em] text-accent">
              System Directory
            </p>
            <h2 className="mt-4 text-4xl font-black tracking-tight text-foreground md:text-6xl">
              Dedicated routes for ecosystems, projects, AI core, and backend delivery.
            </h2>
          </div>
          <p className="max-w-2xl text-lg leading-8 text-foreground/68">
            The portfolio now has a clearer structure inspired by the reference
            site&apos;s stronger section rhythm, but rebuilt for your own stack,
            admin system, and normalized public data layer.
          </p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-4">
          {hubData.directory.map((item, index) => (
            <motion.div
              key={item.slug}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ delay: index * 0.08 }}
            >
              <Link
                href={item.href}
                className="group relative flex h-full flex-col overflow-hidden rounded-[2rem] border border-foreground/10 bg-background/80 p-6 shadow-[0_18px_45px_rgba(2,6,23,0.08)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-accent/30"
              >
                <div className={`absolute inset-x-0 top-0 h-24 bg-gradient-to-br ${item.accent} opacity-70 blur-2xl`} />
                <div className="relative flex items-center justify-between">
                  <div className="rounded-2xl border border-foreground/10 bg-foreground/5 p-3 text-foreground/70">
                    {getIcon(item.slug)}
                  </div>
                  <ArrowRight
                    size={16}
                    className="text-foreground/35 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-accent"
                  />
                </div>
                <p className="relative mt-6 text-[10px] font-mono font-bold uppercase tracking-[0.22em] text-accent">
                  {item.eyebrow}
                </p>
                <h3 className="relative mt-3 text-2xl font-black tracking-tight text-foreground">
                  {item.title}
                </h3>
                <p className="relative mt-4 text-sm leading-7 text-foreground/68">
                  {item.summary}
                </p>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
