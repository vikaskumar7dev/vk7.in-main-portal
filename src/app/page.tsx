"use client";

import { motion, useScroll, useSpring, AnimatePresence } from "framer-motion";
import dynamic from "next/dynamic";
import { GitCommit, Server } from "lucide-react";

import Hero from "@/components/Hero";
import Services from "@/components/Services";
import Projects from "@/components/Projects";
import ArchitectureFlow from "@/components/ArchitectureFlow";
import Experience from "@/components/Experience";
import Skills from "@/components/Skills";
import ContactCTA from "@/components/ContactCTA";
import ModuleDirectory from "@/components/sections/ModuleDirectory";
import { usePortfolioData } from "@/components/data/PortfolioDataProvider";

const Scene = dynamic(() => import("@/components/Scene"), { ssr: false });

export default function Home() {
  const { data } = usePortfolioData();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });

  return (
    <>
      <motion.div className="fixed inset-0 z-[-10] bg-background transition-colors duration-300 pointer-events-none">
        <Scene />
      </motion.div>

      <div className="fixed inset-0 z-[-5] pointer-events-none opacity-[0.03] dark:opacity-[0.05] mix-blend-overlay transition-opacity duration-300 bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />

      <motion.div
        className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-accent via-accent-secondary to-accent origin-left z-[100] shadow-[0_0_15px_var(--accent-glow)] transition-colors duration-300"
        style={{ scaleX }}
      />

      <AnimatePresence>
        {data.metrics.latestCommitRepo && data.metrics.latestCommitMessage ? (
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 1.2, duration: 0.8 }}
            className="fixed bottom-8 left-8 z-40 hidden xl:flex flex-col gap-2 p-4 bg-background/80 backdrop-blur-md border border-foreground/10 rounded-2xl shadow-xl w-64 transition-colors duration-300"
          >
            <div className="flex items-center justify-between border-b border-foreground/10 pb-2 transition-colors duration-300">
              <span className="text-[10px] font-mono font-bold text-foreground/50 uppercase tracking-widest flex items-center gap-1.5 transition-colors duration-300">
                <Server size={12} className="text-accent" /> Live Node Log
              </span>
            </div>
            <div className="flex items-start gap-2 mt-1">
              <GitCommit size={14} className="text-accent-secondary mt-0.5 shrink-0" />
              <div className="flex flex-col">
                <span className="text-[10px] font-mono text-accent font-bold truncate w-48 transition-colors duration-300">{data.metrics.latestCommitRepo}</span>
                <span className="text-xs text-foreground/70 line-clamp-2 leading-tight transition-colors duration-300">{data.metrics.latestCommitMessage}</span>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <motion.main initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.2, ease: "easeOut" }} className="flex flex-col relative z-10 bg-transparent">
        <Hero />
        <Divider />
        <ModuleDirectory />
        <Divider />
        <Services />
        <Divider />
        <Projects />
        <Divider />
        <ArchitectureFlow />
        <Divider />
        <Experience />
        <Divider />
        <Skills />
        <Divider />
        <ContactCTA />
      </motion.main>
    </>
  );
}

function Divider() {
  return (
    <div className="w-full max-w-7xl mx-auto flex items-center justify-center py-12 md:py-20 opacity-40 dark:opacity-60 transition-opacity duration-300">
      <div className="w-1/3 h-px bg-gradient-to-r from-transparent to-accent/50 transition-colors duration-300" />
      <div className="relative mx-4 flex items-center justify-center">
        <div className="absolute w-6 h-6 rounded-full bg-accent-secondary/20 animate-ping transition-colors duration-300" />
        <div className="w-2 h-2 rounded-full bg-accent shadow-[0_0_12px_var(--accent-glow)] transition-colors duration-300" />
      </div>
      <div className="w-1/3 h-px bg-gradient-to-l from-transparent to-accent/50 transition-colors duration-300" />
    </div>
  );
}

