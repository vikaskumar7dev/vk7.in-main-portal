"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Server, Smartphone, Cpu, Sparkles, Bot, Activity, ExternalLink } from "lucide-react";

type Skill = {
  name: string;
  insight: string;
  url: string;
  version?: string;
};

const skillCategories = [
  {
    title: "Backend & Architecture",
    icon: <Server className="text-accent" size={24} />,
    skills: [
      { name: "C#", insight: "Primary language for robust enterprise logic and service design.", url: "https://learn.microsoft.com/en-us/dotnet/csharp/" },
      { name: ".NET Core", insight: "Used to build high-performance APIs and operational backends.", url: "https://dotnet.microsoft.com/", version: "v8 LTS" },
      { name: "MariaDB", insight: "Persistence layer for synced profiles, content items, and showcase state.", url: "https://mariadb.org/", version: "v11+" },
      { name: "Docker", insight: "Useful for consistent deployment and service isolation.", url: "https://docs.docker.com/" }
    ] as Skill[]
  },
  {
    title: "Mobile & Cross-Platform",
    icon: <Smartphone className="text-accent-secondary" size={24} />,
    skills: [
      { name: "React Native", insight: "Cross-platform mobile delivery for production client apps.", url: "https://reactnative.dev/", version: "Current" },
      { name: "Flutter", insight: "High-control cross-platform UI delivery when product demands it.", url: "https://flutter.dev/", version: "Stable" },
      { name: "TypeScript", insight: "Strict typing keeps frontend and admin code easier to evolve safely.", url: "https://www.typescriptlang.org/", version: "v5" },
      { name: "Next.js", insight: "Drives both the public portfolio and the admin platform hub in one app.", url: "https://nextjs.org/docs", version: "v16" }
    ] as Skill[]
  },
  {
    title: "AI & System Ops",
    icon: <Cpu className="text-emerald-500" size={24} />,
    skills: [
      { name: "Gemini AI API", insight: "LLM-powered assistance and smart application experiences.", url: "https://ai.google.dev/docs", version: "Gemini 1.5" },
      { name: "Data Lineage", insight: "Tracking data movement and sensitivity through real workflows.", url: "https://www.ibm.com/topics/data-lineage" },
      { name: "CI/CD Pipelines", insight: "Reliable delivery and change control for web and backend systems.", url: "https://docs.github.com/en/actions" },
      { name: "Tailwind CSS", insight: "Fast, expressive interface development without visual drift.", url: "https://tailwindcss.com/docs", version: "v4" }
    ] as Skill[]
  }
];

export default function Skills() {
  const [activeSkill, setActiveSkill] = useState<Skill | null>(null);

  return (
    <section id="skills" className="py-32 px-6 md:px-12 lg:px-20 bg-transparent relative z-10 overflow-hidden transition-colors duration-500">
      <div className="max-w-7xl mx-auto relative z-10">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-20">
          <div className="inline-flex items-center gap-2 px-4 py-2 mb-6 rounded-full border border-accent-secondary/20 bg-accent-secondary/10 backdrop-blur-sm transition-colors duration-300"><Activity size={14} className="text-accent-secondary animate-pulse" /><span className="text-[10px] font-mono font-bold text-accent-secondary uppercase tracking-widest transition-colors duration-300">System Capabilities</span></div>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-foreground mb-6 tracking-tight transition-colors duration-300">Technical <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent to-accent-secondary">Arsenal</span></h2>
          <p className="text-lg text-foreground/60 font-medium max-w-2xl mx-auto transition-colors duration-300">The tools behind the portfolio, the admin surface, and the backend systems that feed both.</p>
        </motion.div>
        <div className="grid lg:grid-cols-12 gap-10">
          <div className="lg:col-span-8 grid md:grid-cols-2 gap-6">
            {skillCategories.map((category, catIdx) => (
              <motion.div key={category.title} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: catIdx * 0.15 }} className={`p-6 md:p-8 rounded-3xl bg-background/60 backdrop-blur-2xl border border-foreground/10 hover:border-accent/50 shadow-xl transition-all duration-500 ${catIdx === 2 ? "md:col-span-2" : ""}`}>
                <div className="flex items-center gap-4 mb-6"><div className="p-3 bg-foreground/5 rounded-2xl border border-foreground/10 shadow-sm transition-colors duration-300">{category.icon}</div><h3 className="text-xl font-bold text-foreground tracking-tight transition-colors duration-300">{category.title}</h3></div>
                <div className="flex flex-wrap gap-3">{category.skills.map((skill) => <button key={skill.name} onClick={() => setActiveSkill(skill)} className={`px-4 py-2 rounded-xl text-xs font-mono font-bold tracking-wider transition-all duration-300 border ${activeSkill?.name === skill.name ? "bg-accent text-background border-accent shadow-[0_0_15px_var(--accent-glow)] scale-105" : "bg-foreground/5 text-foreground/60 border-foreground/10 hover:bg-accent/10 hover:border-accent/50 hover:text-accent"}`}>{skill.name}</button>)}</div>
              </motion.div>
            ))}
          </div>
          <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="lg:col-span-4">
            <div className="sticky top-32 w-full h-full min-h-[380px] bg-background/80 backdrop-blur-2xl rounded-3xl overflow-hidden border border-foreground/10 shadow-2xl transition-colors duration-300">
              <div className="bg-foreground/5 p-4 flex items-center justify-between border-b border-foreground/10 relative transition-colors duration-300"><div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-accent to-transparent opacity-50"></div><div className="flex items-center gap-2"><Bot size={16} className="text-accent" /><span className="text-[10px] font-mono font-bold text-foreground/70 uppercase tracking-widest transition-colors duration-300">AI Context Analyzer</span></div></div>
              <div className="p-6 relative h-[calc(100%-60px)] flex flex-col bg-transparent">
                <AnimatePresence mode="wait">
                  {!activeSkill ? (
                    <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex-1 flex flex-col items-center justify-center text-center gap-4 opacity-70">
                      <div className="p-4 bg-accent/10 rounded-full border border-accent/20 transition-colors duration-300"><Sparkles size={28} className="text-accent animate-pulse" /></div>
                      <p className="text-xs font-mono text-foreground/50 uppercase tracking-widest max-w-[200px] transition-colors duration-300">Awaiting technology selection for neural analysis.</p>
                    </motion.div>
                  ) : (
                    <motion.div key={activeSkill.name} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="flex-1 flex flex-col">
                      <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-accent/10 text-accent border border-accent/30 rounded-md text-[10px] font-mono uppercase tracking-widest mb-6 transition-colors duration-300"><Activity size={12} className="text-accent" /> Target: {activeSkill.name}</div>
                      <p className="text-foreground/90 leading-relaxed font-mono text-sm transition-colors duration-300 flex-1"><span className="text-accent-secondary font-bold mr-2">&gt; root@vikas-ai:~#</span>{activeSkill.insight}</p>
                      <div className="mt-6 pt-4 border-t border-foreground/10 flex flex-col gap-3">
                        <div className="flex justify-between items-center text-[10px] font-mono text-foreground/50"><span>Telemetry Data:</span><span className="text-green-500 font-bold">{activeSkill.version || "Stable"}</span></div>
                        <a href={activeSkill.url} target="_blank" rel="noopener noreferrer" className="w-full py-2.5 bg-foreground/5 border border-foreground/10 hover:border-accent hover:text-accent text-foreground/60 text-[10px] font-bold font-mono uppercase tracking-widest rounded-lg flex justify-center items-center gap-2 transition-all duration-300"><ExternalLink size={12} /> Verify Documentation</a>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

