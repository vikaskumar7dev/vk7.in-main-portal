"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Github, Linkedin, Globe, Mail, ArrowUp, MapPin, Clock, Terminal, Activity, BrainCircuit } from "lucide-react";
import Link from "next/link";

import { usePortfolioData } from "@/components/data/PortfolioDataProvider";

export default function Footer() {
  const { data } = usePortfolioData();
  const currentYear = new Date().getFullYear();
  const [time, setTime] = useState<string>("");
  const [ping, setPing] = useState(12);
  const [llmLatency, setLlmLatency] = useState(45);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString("en-US", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    const telemetryInterval = setInterval(() => {
      setPing(Math.floor(Math.random() * 8) + 10);
      setLlmLatency(Math.floor(Math.random() * 15) + 35);
    }, 2000);
    return () => {
      clearInterval(interval);
      clearInterval(telemetryInterval);
    };
  }, []);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <footer id="contact" className="relative bg-background text-foreground overflow-hidden border-t border-foreground/10 z-10 pt-10 transition-colors duration-300">
      <div className="flex overflow-hidden whitespace-nowrap border-y border-accent/20 py-3 bg-background/80 backdrop-blur-md relative z-20 transition-colors duration-300">
        <motion.div animate={{ x: [0, -1200] }} transition={{ ease: "linear", duration: 30, repeat: Infinity }} className="flex gap-10 text-xs md:text-sm font-mono font-bold text-accent/80 uppercase tracking-widest">
          {Array(6).fill("UNIFIED API HUB ACTIVE • NEW ROUTES FOR ECOSYSTEMS, PROJECTS, AI CORE, AND PLATFORM HUB • INTERNAL DATA LAYER SERVING PUBLIC SITE • CONNECTOR HEALTH MONITORING ENABLED • ").map((text, i) => (
            <span key={i}>{text}</span>
          ))}
        </motion.div>
      </div>

      <div className="max-w-7xl mx-auto relative z-20 flex flex-col pt-24 pb-12 px-6 md:px-12 lg:px-20">
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mx-auto mb-20 w-full max-w-4xl p-10 md:p-16 cyber-glass bg-background/60 backdrop-blur-2xl border border-foreground/10 shadow-[0_20px_40px_rgba(0,0,0,0.1)] rounded-3xl transition-colors duration-300">
          <div className="flex justify-center items-center gap-2 mb-6">
            <Terminal size={20} className="text-accent" />
            <span className="font-mono text-accent tracking-widest text-sm font-bold uppercase transition-colors duration-300">System.Deploy()</span>
          </div>
          <h2 className="text-4xl md:text-6xl font-black text-foreground mb-6 tracking-tighter transition-colors duration-300">Let&apos;s build the <br className="hidden md:block" /> <span className="bg-clip-text text-transparent bg-gradient-to-r from-accent to-accent-secondary">future together.</span></h2>
          <p className="text-lg text-foreground/70 max-w-2xl mx-auto mb-10 transition-colors duration-300">Open for new work. This portfolio is now powered by the same internal data hub that manages GitHub, LinkedIn, Meta, and X content in one place.</p>
          <div className="flex flex-col sm:flex-row justify-center items-center gap-6">
            <a href={`mailto:${data.identity.email}`} className="group relative inline-flex items-center gap-3 px-8 py-4 bg-accent text-background font-black font-mono uppercase tracking-wider rounded-xl overflow-hidden transition-all hover:scale-105 shadow-[0_0_20px_var(--accent-glow)] duration-300">
              <Mail size={18} className="relative z-10" />
              <span className="relative z-10">Initialize_Contact</span>
            </a>
            <button onClick={scrollToTop} className="group inline-flex items-center gap-3 px-8 py-4 bg-transparent border border-accent/50 text-accent font-mono font-bold uppercase tracking-wider rounded-xl hover:bg-accent/10 transition-all hover:scale-105 duration-300">
              <ArrowUp size={18} className="group-hover:-translate-y-1 transition-transform" />
              <span>Return_To_Top</span>
            </button>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 w-full mb-16 px-4">
          <div className="flex flex-col gap-4">
            <h3 className="font-mono text-sm font-bold text-foreground uppercase tracking-widest">Platforms</h3>
            {data.socialLinks.map((link) => <Link key={link.platform} href={link.url} className="text-sm font-medium text-foreground/60 hover:text-accent transition-colors duration-300">{link.label} • {link.value}</Link>)}
          </div>
          <div className="flex flex-col gap-4">
            <h3 className="font-mono text-sm font-bold text-foreground uppercase tracking-widest">Explore</h3>
            <Link href="/ecosystems" className="text-sm font-medium text-foreground/60 hover:text-accent-secondary transition-colors duration-300">Ecosystems</Link>
            <Link href="/projects" className="text-sm font-medium text-foreground/60 hover:text-accent-secondary transition-colors duration-300">Projects</Link>
            <Link href="/ai-core" className="text-sm font-medium text-foreground/60 hover:text-accent-secondary transition-colors duration-300">AI Core</Link>
            <Link href="/platform-hub" className="text-sm font-medium text-foreground/60 hover:text-accent-secondary transition-colors duration-300">Platform Hub</Link>
          </div>
          <div className="flex flex-col gap-4">
            <h3 className="font-mono text-sm font-bold text-foreground uppercase tracking-widest">Admin</h3>
            <Link href="/admin" className="text-sm font-medium text-foreground/60 hover:text-accent transition-colors duration-300">Overview dashboard</Link>
            <Link href="/admin/platforms" className="text-sm font-medium text-foreground/60 hover:text-accent transition-colors duration-300">Platform connections</Link>
            <Link href="/admin/showcase" className="text-sm font-medium text-foreground/60 hover:text-accent transition-colors duration-300">Showcase manager</Link>
          </div>
          <div className="flex flex-col gap-4">
            <h3 className="font-mono text-sm font-bold text-foreground uppercase tracking-widest">Identity</h3>
            <p className="text-sm text-foreground/60">{data.identity.location}</p>
            <p className="text-sm text-foreground/60">{data.metrics.availability}</p>
            <Link href={data.identity.resumeUrl} className="text-sm font-bold text-foreground hover:text-accent transition-colors duration-300 mt-2">View Resume</Link>
          </div>
        </div>

        <div className="w-full h-px bg-gradient-to-r from-transparent via-foreground/20 to-transparent mb-8 transition-colors duration-300"></div>

        <div className="w-full flex flex-col xl:flex-row justify-between items-center xl:items-end gap-10">
          <div className="flex flex-col items-center xl:items-start gap-4">
            <span className="text-2xl font-black text-foreground flex items-center gap-1 tracking-tight transition-colors duration-300">VikasKumar<span className="text-accent font-mono text-sm tracking-widest">_DEV</span></span>
            <div className="flex flex-col sm:flex-row items-center gap-3 text-xs font-mono font-medium text-foreground/70 bg-foreground/5 p-2 border border-foreground/10 rounded-xl transition-colors duration-300">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-background border border-foreground/10 rounded-lg shadow-sm transition-colors duration-300"><MapPin size={12} className="text-accent-secondary" /><span>NODE: DADRI_UP</span></div>
              <div className="flex items-center gap-2 px-3 py-1.5 bg-background border border-foreground/10 rounded-lg shadow-sm transition-colors duration-300"><Clock size={12} className="text-accent" /><span>SYS_TIME: {time}</span></div>
              <div className="flex items-center gap-2 px-3 py-1.5 bg-background border border-foreground/10 rounded-lg shadow-sm transition-colors duration-300"><Activity size={12} className="text-emerald-500" /><span>PING: {ping}ms</span></div>
              <div className="flex items-center gap-2 px-3 py-1.5 bg-background border border-foreground/10 rounded-lg shadow-sm transition-colors duration-300"><BrainCircuit size={12} className="text-orange-500" /><span>LLM_LATENCY: {llmLatency}ms</span></div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {data.socialLinks.map((link) => (
              <a key={link.platform} href={link.url} target="_blank" rel="noopener noreferrer" className="p-3 bg-background border border-foreground/10 rounded-xl hover:bg-foreground/5 hover:border-accent transition-all group shadow-sm hover:-translate-y-1 duration-300">
                {link.platform === "github" ? <Github size={20} className="text-foreground/60 group-hover:text-accent transition-colors duration-300" /> : link.platform === "linkedin" ? <Linkedin size={20} className="text-foreground/60 group-hover:text-accent transition-colors duration-300" /> : <Globe size={20} className="text-foreground/60 group-hover:text-accent transition-colors duration-300" />}
              </a>
            ))}
          </div>

          <div className="flex flex-col items-center xl:items-end gap-2 text-right mt-4 xl:mt-0">
            <p className="text-[10px] font-mono text-foreground/50 uppercase tracking-widest mb-1 transition-colors duration-300">© {currentYear} Vikas Kumar. All rights reserved.</p>
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/20 transition-colors duration-300">
              <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse shadow-[0_0_8px_var(--accent-glow)]"></span>
              <p className="text-[9px] font-mono text-accent uppercase tracking-widest font-bold">Powered by internal admin hub</p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

