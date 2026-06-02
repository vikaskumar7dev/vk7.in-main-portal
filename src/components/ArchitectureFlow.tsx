"use client";

import { motion } from "framer-motion";
import { Globe, Server, BrainCircuit, Database, Activity, Network, ExternalLink } from "lucide-react";

const nodes = [
  {
    id: "edge",
    title: "Client & Admin Surface",
    icon: <Globe size={24} className="text-blue-500" />,
    status: "Next.js 16",
    desc: "Public portfolio and internal admin live in one Next.js app, reducing duplication and keeping data ownership centralized.",
    tools: ["Next.js", "React 19", "Tailwind"],
    color: "bg-blue-500/10 border-blue-500/30",
    url: "/platform-hub",
  },
  {
    id: "api",
    title: "Connector Service Layer",
    icon: <Server size={24} className="text-violet-500" />,
    status: "Unified APIs",
    desc: "A shared connector contract normalizes GitHub, LinkedIn, Meta, and X into platform-agnostic profile and content models.",
    tools: ["Route Handlers", "Connectors", "Sync Logs"],
    color: "bg-violet-500/10 border-violet-500/30",
    url: "/ecosystems",
  },
  {
    id: "ml",
    title: "AI Layer",
    icon: <BrainCircuit size={24} className="text-emerald-500" />,
    status: "Gemini Chat",
    desc: "The portfolio chat assistant stays online while the admin hub supplies current portfolio and showcase context from internal data.",
    tools: ["Gemini API", "Prompt Context", "Portfolio Chat"],
    color: "bg-emerald-500/10 border-emerald-500/30",
    url: "/ai-core",
  },
  {
    id: "db",
    title: "MariaDB Persistence",
    icon: <Database size={24} className="text-orange-500" />,
    status: "Operational",
    desc: "Profile snapshots, connector state, showcase records, and sync history are stored in MariaDB so the site no longer depends on browser-side third-party calls.",
    tools: ["MariaDB", "Encrypted Tokens", "Showcase Data"],
    color: "bg-orange-500/10 border-orange-500/30",
    url: "/admin/logs",
  }
];

export default function ArchitectureFlow() {
  return (
    <section id="architecture" className="py-32 relative z-10 w-full overflow-hidden transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-6 md:px-12 lg:px-20 relative">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-100px" }} className="text-center max-w-3xl mx-auto mb-24">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-foreground/10 bg-background/50 backdrop-blur-md shadow-sm mb-6 transition-colors duration-300"><Network size={14} className="text-accent-secondary" /><span className="text-[10px] font-mono font-bold uppercase tracking-widest text-foreground/60 transition-colors duration-300">System Design Flow</span></div>
          <h2 className="text-4xl md:text-5xl font-black text-foreground tracking-tight mb-6 transition-colors duration-300">Architecting for <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent to-accent-secondary">Control & Intelligence.</span></h2>
          <p className="text-lg text-foreground/70 font-medium transition-colors duration-300">The portfolio now runs on a single architecture that owns connectors, sync jobs, content normalization, and public rendering inside one application.</p>
        </motion.div>
        <div className="grid gap-8 lg:grid-cols-4">
          {nodes.map((node, index) => (
            <motion.article key={node.id} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.1 }} className="relative rounded-[2rem] border border-foreground/10 bg-background p-6 shadow-sm transition-all duration-500 hover:-translate-y-2 hover:border-foreground/30">
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-5 ${node.color}`}>{node.icon}</div>
              <h3 className="text-lg font-black text-foreground mb-3 transition-colors duration-300">{node.title}</h3>
              <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-widest mb-5 px-3 py-1.5 rounded-full bg-foreground/5 border border-foreground/10 transition-colors duration-300 text-accent"><Activity size={12} className="animate-pulse" />{node.status}</div>
              <p className="text-sm text-foreground/70 font-medium mb-8 transition-colors duration-300 flex-1">{node.desc}</p>
              <div className="flex flex-wrap justify-center gap-2 mt-auto mb-6">{node.tools.map((tool, i) => <span key={i} className="px-2.5 py-1 bg-foreground/5 text-foreground/80 border border-foreground/10 text-[10px] font-bold rounded-lg">{tool}</span>)}</div>
              <a href={node.url} className="w-full py-3 flex items-center justify-center gap-2 text-xs font-bold text-foreground/60 bg-foreground/5 hover:bg-foreground/10 hover:text-accent rounded-xl transition-colors duration-300 border border-transparent hover:border-foreground/20"><ExternalLink size={14} /> Review Specs</a>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

