"use client";

import { motion, AnimatePresence, Variants } from "framer-motion";
import { useEffect, useState } from "react";
import { Activity, Download, Github, Globe, Linkedin, Sparkles } from "lucide-react";

import { usePortfolioData } from "@/components/data/PortfolioDataProvider";

export default function Hero() {
  const { data } = usePortfolioData();
  const [currentRole, setCurrentRole] = useState(0);

  const roles = [
    data.identity.title,
    "LLM Integration Specialist",
    "Cross-Platform Mobile Developer",
    "Enterprise Backend Architect",
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentRole((prev) => (prev + 1) % roles.length);
    }, 3200);
    return () => clearInterval(interval);
  }, [roles.length]);

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.2 } },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, type: "spring", stiffness: 100 } },
  };

  return (
    <section id="hero" className="relative min-h-screen flex items-center justify-center pt-32 pb-20 px-6 md:px-12 lg:px-20 bg-transparent overflow-hidden transition-colors duration-500">
      <div className="grid lg:grid-cols-2 gap-16 items-center w-full max-w-7xl relative z-10">
        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="text-left relative z-20">
          <motion.div variants={itemVariants} className="inline-flex items-center gap-2 mb-8 px-4 py-2 rounded-full border border-accent/20 bg-accent/10 backdrop-blur-xl shadow-sm transition-all">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-accent font-mono text-[10px] font-bold tracking-widest uppercase">Admin-Backed Portfolio Active</span>
          </motion.div>

          <motion.h1 variants={itemVariants} className="text-6xl md:text-8xl font-black tracking-tighter mb-6 text-foreground leading-[0.9] transition-colors">
            <span className="block text-sm font-mono text-foreground/50 tracking-[0.3em] uppercase mb-4">Initialize Identity //</span>
            {data.identity.name.split(" ")[0]} <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-accent via-accent-secondary to-emerald-500">{data.identity.name.split(" ").slice(1).join(" ")}</span>
          </motion.h1>

          <motion.div variants={itemVariants} className="h-12 mb-8 overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div key={currentRole} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -30 }} transition={{ duration: 0.5, type: "spring", stiffness: 100 }} className="text-2xl md:text-4xl font-extrabold text-foreground/80 flex items-center gap-3 transition-colors">
                <Activity className="text-accent" size={28} />
                {roles[currentRole]}
              </motion.div>
            </AnimatePresence>
          </motion.div>

          <motion.p variants={itemVariants} className="text-lg md:text-xl text-foreground/70 mb-12 max-w-lg leading-relaxed font-medium transition-colors">
            {data.identity.summary}
          </motion.p>

          <motion.div variants={itemVariants} className="flex flex-wrap gap-4 mb-16">
            <motion.a whileHover={{ scale: 1.02, y: -2 }} whileTap={{ scale: 0.98 }} href={data.socialLinks.find((item) => item.platform === "github")?.url || "https://github.com/vikaskumar7dev"} target="_blank" rel="noopener noreferrer" className="group relative px-8 py-4 bg-foreground text-background font-black font-mono text-xs uppercase tracking-widest rounded-2xl overflow-hidden shadow-2xl transition-colors">
              <div className="absolute inset-0 bg-accent translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
              <span className="relative z-10 flex items-center gap-2"><Github size={18} /> Access_Repos</span>
            </motion.a>
            <motion.a whileHover={{ scale: 1.02, y: -2 }} whileTap={{ scale: 0.98 }} href={data.identity.resumeUrl} className="px-8 py-4 border-2 border-foreground/10 text-foreground font-bold font-mono text-xs uppercase tracking-widest rounded-2xl flex items-center gap-2 hover:bg-foreground/5 transition-all">
              <Download size={18} /> Get_Specs.pdf
            </motion.a>
          </motion.div>

          <motion.div variants={itemVariants} className="grid grid-cols-3 gap-8 pt-8 border-t border-foreground/10 transition-colors">
            <div>
              <div className="text-2xl font-black text-foreground transition-colors">{data.metrics.projects}</div>
              <div className="text-[9px] font-mono font-bold text-accent uppercase tracking-widest mt-1">Projects</div>
            </div>
            <div>
              <div className="text-2xl font-black text-foreground transition-colors">{data.metrics.network}</div>
              <div className="text-[9px] font-mono font-bold text-accent-secondary uppercase tracking-widest mt-1">Network</div>
            </div>
            <div>
              <div className="text-2xl font-black text-emerald-500 transition-colors">{data.metrics.systemLoad}%</div>
              <div className="text-[9px] font-mono font-bold text-emerald-500 uppercase tracking-widest mt-1">Engine_Load</div>
            </div>
          </motion.div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="rounded-[2.5rem] border border-foreground/10 bg-background/80 backdrop-blur-2xl p-8 shadow-2xl">
          <div className="flex items-center justify-between border-b border-foreground/10 pb-4">
            <div>
              <p className="text-xs font-mono uppercase tracking-[0.2em] text-accent">Platform Hub</p>
              <h2 className="mt-2 text-2xl font-black">One source of truth</h2>
            </div>
            <Sparkles className="text-accent-secondary" />
          </div>
          <div className="mt-6 space-y-4">
            {data.platformSummaries.slice(0, 4).map((item) => (
              <div key={item.platform} className="rounded-2xl border border-foreground/10 bg-foreground/5 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold">{item.label}</p>
                    <p className="text-sm text-foreground/60">{item.headline || "Waiting for synced profile details"}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-mono uppercase tracking-widest text-foreground/50">{item.metricLabel}</p>
                    <p className="text-sm font-bold text-accent">{item.metricValue}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap gap-3 text-xs font-mono uppercase tracking-widest text-foreground/60">
            <a href={data.socialLinks.find((item) => item.platform === "linkedin")?.url || "#"} className="inline-flex items-center gap-2 rounded-full border border-foreground/10 px-3 py-2 hover:text-accent"><Linkedin size={14} /> LinkedIn</a>
            <a href={data.socialLinks.find((item) => item.platform === "meta")?.url || "#"} className="inline-flex items-center gap-2 rounded-full border border-foreground/10 px-3 py-2 hover:text-accent"><Globe size={14} /> Meta</a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

