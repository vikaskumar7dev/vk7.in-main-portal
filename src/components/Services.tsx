"use client";

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { BrainCircuit, Server, Smartphone, ShieldCheck, Network, Cpu } from "lucide-react";
import React, { MouseEvent, useRef } from "react";

// --- Advanced 3D Tilt Card Component ---
interface Service {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  stack: string[];
}

const ServiceCard = ({ service, index }: { service: Service; index: number }) => {
  const ref = useRef<HTMLDivElement>(null);
  
  // Framer Motion values for 3D math tracking
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  // Add buttery smooth springs to the mouse movement
  const mouseXSpring = useSpring(x, { stiffness: 150, damping: 20 });
  const mouseYSpring = useSpring(y, { stiffness: 150, damping: 20 });

  // Map mouse position to 3D rotation angles (-15 to 15 degrees)
  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["15deg", "-15deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-15deg", "15deg"]);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;
    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.6, delay: index * 0.1 }}
      className="relative w-full group cursor-crosshair perspective-1000"
    >
      {/* Hover Gradient Aura - Adapts to Theme Accents */}
      <div className="absolute inset-0 bg-gradient-to-br from-accent/20 to-accent-secondary/20 rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      
      {/* The Glass Card */}
      <div className="relative h-full flex flex-col p-8 cyber-glass rounded-3xl overflow-hidden border border-foreground/10 group-hover:border-accent/50 transition-colors duration-500 bg-background/60 z-10">
        
        {/* Dynamic Glowing Background Blob */}
        <motion.div 
          className="absolute -top-24 -right-24 w-48 h-48 bg-gradient-to-br from-accent/20 to-accent-secondary/20 rounded-full blur-3xl transition-colors duration-500"
          style={{ x: useTransform(mouseXSpring, [-0.5, 0.5], [-50, 50]), y: useTransform(mouseYSpring, [-0.5, 0.5], [-50, 50]) }}
        />

        <div className="flex items-center justify-between mb-6 translate-z-10">
          <div className="p-3 bg-foreground/5 border border-foreground/10 shadow-inner rounded-2xl text-accent group-hover:text-accent-secondary transition-colors duration-300">
            {service.icon}
          </div>
          <span className="text-[10px] font-mono font-bold tracking-widest text-foreground/50 uppercase transition-colors duration-300">
            {service.id}
          </span>
        </div>

        <h3 className="text-2xl font-black text-foreground mb-3 translate-z-10 tracking-tight transition-colors duration-300">
          {service.title}
        </h3>
        
        <p className="text-sm text-foreground/70 leading-relaxed mb-8 flex-1 translate-z-10 transition-colors duration-300">
          {service.description}
        </p>

        {/* AI System Log Output */}
        <div className="mt-auto pt-5 border-t border-foreground/10 translate-z-10 transition-colors duration-300">
          <div className="flex items-center gap-2 mb-3">
            <Cpu size={14} className="text-accent-secondary" />
            <span className="text-[10px] font-mono text-accent-secondary uppercase tracking-wider font-bold transition-colors duration-300">Core Stack Injection</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {service.stack.map((tech: string, i: number) => (
              <span key={i} className="px-2.5 py-1 text-[10px] font-mono bg-background text-accent border border-accent/30 rounded-md transition-colors duration-300 shadow-sm">
                {tech}
              </span>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default function Services() {
  const servicesData: Service[] = [
    {
      id: "SYS_01",
      title: "AI & ML Integration",
      description: "Seamlessly embedding advanced LLMs like Google Gemini into production environments to create smart, predictive, and context-aware digital products.",
      icon: <BrainCircuit size={28} />,
      stack: ["Gemini API", "Python", "Data Intelligence", "Prompt Engineering"]
    },
    {
      id: "SYS_02",
      title: "Enterprise Backend Architecture",
      description: "Designing high-throughput, secure, and scalable server-side logic capable of handling complex data lineage and high-concurrency traffic.",
      icon: <Server size={28} />,
      stack: ["C#", "ASP.NET Core", "SQL", "Docker", "Microservices"]
    },
    {
      id: "SYS_03",
      title: "Cross-Platform Ecosystems",
      description: "Building responsive, native-feeling mobile applications alongside blazing-fast web admin panels from a unified, maintainable codebase.",
      icon: <Smartphone size={28} />,
      stack: ["React Native", "Flutter", "Next.js", "TypeScript"]
    },
    {
      id: "SYS_04",
      title: "Data Security & Lineage",
      description: "Implementing strict data governance, identifying PII streams, and ensuring critical data elements are secure across organizational silos.",
      icon: <ShieldCheck size={28} />,
      stack: ["PII Parsing", "Cryptography", "Enterprise Security"]
    },
    {
      id: "SYS_05",
      title: "System Automation & CI/CD",
      description: "Eliminating manual bottlenecks by writing robust deployment pipelines and operational automation scripts to keep delivery continuous and flawless.",
      icon: <Network size={28} />,
      stack: ["Git", "GitHub Actions", "Cloud Deployment", "Bash"]
    }
  ];

  return (
    <section id="services" className="py-32 px-6 md:px-12 lg:px-20 bg-transparent relative z-10 transition-colors duration-300">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-20">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-3 py-1.5 mb-6 rounded-full border border-accent/30 bg-accent/10 backdrop-blur-sm transition-colors duration-300"
          >
            <span className="w-2 h-2 rounded-full bg-accent animate-pulse shadow-[0_0_8px_var(--accent-glow)] transition-colors duration-300"></span>
            <span className="text-[10px] font-mono font-bold text-accent uppercase tracking-widest transition-colors duration-300">
              Operational Capabilities
            </span>
          </motion.div>
          
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-5xl lg:text-6xl font-black text-foreground mb-6 tracking-tight transition-colors duration-300"
          >
            Engineering <span className="text-gradient cyber-glitch" data-text="Intelligence">Intelligence</span>
          </motion.h2>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-lg text-foreground/70 max-w-2xl transition-colors duration-300"
          >
            I don&apos;t just write code. I design secure, scalable neural architectures and cross-platform systems tailored for the modern data-driven enterprise.
          </motion.p>
        </div>

        {/* 3D Grid Layout */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {servicesData.map((service, index) => (
            <ServiceCard key={service.id} service={service} index={index} />
          ))}
        </div>

      </div>
    </section>
  );
}