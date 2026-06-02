"use client";

import { motion } from "framer-motion";
import { ExternalLink, Github, LayoutDashboard, Sparkles } from "lucide-react";

import { usePortfolioData } from "@/components/data/PortfolioDataProvider";

function deriveCategory(badge: string | null) {
  if (!badge) return "Showcase";
  if (badge.toLowerCase().includes("repo")) return "AI Systems";
  if (badge.toLowerCase().includes("linkedin")) return "Enterprise Web";
  return badge;
}

export default function Projects() {
  const { data } = usePortfolioData();

  return (
    <section id="projects" className="py-32 px-6 md:px-12 lg:px-20 bg-transparent relative z-10 transition-colors duration-300">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4 px-4 py-2 bg-accent/10 border border-accent/20 w-max rounded-full transition-colors duration-300">
              <LayoutDashboard className="text-accent" size={16} />
              <span className="text-accent font-mono text-[10px] font-bold tracking-widest uppercase">Showcase_Items</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-black text-foreground mb-4 tracking-tight transition-colors duration-300">
              Featured <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent to-accent-secondary">Architecture</span>
            </h2>
            <p className="text-lg text-foreground/60 max-w-xl transition-colors duration-300">
              Curated highlights pulled from the unified social admin hub and controlled from one internal showcase manager.
            </p>
          </div>
          <a href="/projects" className="rounded-full border border-foreground/10 px-5 py-3 text-xs font-mono uppercase tracking-widest text-foreground/70 transition-colors hover:border-accent hover:text-accent">Open Projects Route</a>
        </div>

        <div className="grid lg:grid-cols-2 xl:grid-cols-3 gap-8">
          {data.showcase.map((project, index) => (
            <motion.article key={project.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.08 }} className="group relative flex flex-col p-8 bg-background/80 backdrop-blur-2xl border border-foreground/10 hover:border-accent/50 rounded-3xl shadow-xl transition-all duration-500 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-accent/5 to-accent-secondary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
              <div className="flex justify-between items-start mb-6">
                <div>
                  <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-accent">{project.platform}</p>
                  <h3 className="mt-3 text-2xl font-bold tracking-tight text-foreground group-hover:text-accent transition-colors duration-300">{project.title}</h3>
                </div>
                <div className="flex gap-2">
                  <a href={project.url} target="_blank" rel="noreferrer" className="p-2 text-foreground/50 hover:text-accent transition-colors duration-300 bg-foreground/5 hover:bg-foreground/10 rounded-full border border-foreground/10 hover:border-accent/30">
                    {project.platform === "github" ? <Github size={16} /> : <ExternalLink size={16} />}
                  </a>
                </div>
              </div>
              <p className="text-foreground/70 mb-6 leading-relaxed text-sm flex-1 transition-colors duration-300">{project.summary || "This showcase entry is ready for richer copy from the admin panel."}</p>
              <div className="mt-auto flex items-center justify-between border-t border-foreground/10 pt-5">
                <span className="rounded-md border border-foreground/20 bg-background px-3 py-1 text-[10px] font-mono font-bold tracking-wider text-foreground/70">{deriveCategory(project.badge)}</span>
                <span className="inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-widest text-accent-secondary"><Sparkles size={12} /> Managed</span>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

