"use client";

import { useRef, MouseEvent } from "react";
import { motion, useScroll, useTransform, useMotionValue, useSpring } from "framer-motion";
import { Terminal, Database, Wrench, Package, BrainCircuit, MapPin, Activity, ExternalLink, Cpu } from "lucide-react";

interface ExperienceNode {
  id: string;
  role: string;
  entity: string;
  timeframe: string;
  icon: React.ReactNode;
  description: string;
  tech: string[];
  isActive: boolean;
  url?: string;
}

const experienceData: ExperienceNode[] = [
  {
    id: "NODE_01",
    role: "AI & Full-Stack Architect",
    entity: "Propmatrix / niwas.ai",
    timeframe: "CURRENT_PROCESS",
    icon: <BrainCircuit size={20} />,
    description: "Architecting AI-driven platforms with C#, ASP.NET Core, React Native, and operationally focused admin surfaces.",
    tech: ["Gemini API", ".NET Core", "React Native", "AI Integration"],
    isActive: true,
    url: "https://ai.google.dev/docs"
  },
  {
    id: "NODE_02",
    role: "Systems Engineer",
    entity: "APS Admission Panel",
    timeframe: "PREVIOUS_STATE",
    icon: <Database size={20} />,
    description: "Built robust admission infrastructure and high-traffic workflow systems with Next.js, Flutter, SQL, and C#.",
    tech: ["Next.js", "Flutter", "SQL", "C#"],
    isActive: false,
    url: "https://nextjs.org/docs"
  },
  {
    id: "NODE_03",
    role: "Logistics & Operations",
    entity: "Blinkit",
    timeframe: "LEGACY_LOG",
    icon: <Package size={20} />,
    description: "Learned real-world throughput, urgency, and operational rigor in a hyper-fast delivery environment.",
    tech: ["Process Optimization", "Logistics", "Workflow Execution"],
    isActive: false
  },
  {
    id: "NODE_04",
    role: "Hardware Systems Technician",
    entity: "Independent Operations",
    timeframe: "ORIGIN_STATE",
    icon: <Wrench size={20} />,
    description: "Hands-on hardware diagnosis and repair built the systems mindset that now powers software architecture work.",
    tech: ["Hardware Debugging", "Embedded Logic", "Systems Repair"],
    isActive: false
  }
];

const TimelineCard = ({ exp }: { exp: ExperienceNode; isEven: boolean }) => {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const mouseXSpring = useSpring(x, { stiffness: 150, damping: 20 });
  const mouseYSpring = useSpring(y, { stiffness: 150, damping: 20 });
  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["10deg", "-10deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-10deg", "10deg"]);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  return (
    <motion.div ref={ref} onMouseMove={handleMouseMove} onMouseLeave={() => { x.set(0); y.set(0); }} style={{ rotateX, rotateY, transformStyle: "preserve-3d" }} className="w-full max-w-md [perspective:1000px] group cursor-crosshair">
      <div className={`p-6 bg-background/60 backdrop-blur-2xl rounded-2xl border transition-all duration-500 overflow-hidden relative ${exp.isActive ? "border-accent shadow-[0_0_30px_var(--accent-glow)]" : "border-foreground/10 hover:border-accent/50"}`}>
        <div className="flex justify-between items-start mb-4 [transform:translateZ(20px)]">
          <div>
            <h3 className={`text-xl font-bold transition-colors duration-300 ${exp.isActive ? "text-accent" : "text-foreground group-hover:text-accent"}`}>{exp.role}</h3>
            <div className="text-sm font-mono text-accent-secondary mt-1 flex items-center gap-2 transition-colors duration-300"><span className="text-foreground/50">@</span> {exp.entity}</div>
          </div>
          <span className={`text-[10px] px-2 py-1 rounded border font-mono tracking-widest transition-colors duration-300 ${exp.isActive ? "bg-accent/10 border-accent/30 text-accent animate-pulse" : "bg-foreground/5 border-foreground/10 text-foreground/50"}`}>{exp.timeframe}</span>
        </div>
        <p className="text-sm text-foreground/70 leading-relaxed mb-6 [transform:translateZ(10px)] transition-colors duration-300">{exp.description}</p>
        <div className="flex flex-wrap gap-2 mb-4 [transform:translateZ(15px)]">{exp.tech.map((tech: string, i: number) => <span key={i} className="text-[10px] font-mono px-2.5 py-1 bg-background text-foreground/80 border border-foreground/10 rounded-md shadow-sm transition-colors duration-300">{tech}</span>)}</div>
        {exp.url ? <a href={exp.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-[10px] font-mono text-foreground/50 hover:text-accent transition-colors duration-300 [transform:translateZ(15px)] relative z-20"><ExternalLink size={12} /> VERIFY_TECH_SPECS</a> : null}
      </div>
    </motion.div>
  );
};

export default function Experience() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: containerRef, offset: ["start center", "end center"] });
  const lineHeight = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  return (
    <section id="experience" className="py-32 px-6 md:px-12 lg:px-20 bg-transparent relative z-10 transition-colors duration-300" ref={containerRef}>
      <div className="max-w-5xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mb-24 p-6 md:p-8 bg-background/60 backdrop-blur-2xl rounded-3xl border border-foreground/10 shadow-[0_0_30px_rgba(0,0,0,0.05)] relative overflow-hidden transition-colors duration-300">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-accent to-accent-secondary opacity-50" />
          <div className="flex items-center justify-between mb-6 border-b border-foreground/10 pb-4 transition-colors duration-300">
            <div className="flex items-center gap-3"><Terminal size={20} className="text-accent" /><h2 className="text-xl md:text-2xl font-mono font-bold text-foreground uppercase tracking-widest transition-colors duration-300">System_Execution_Log</h2></div>
            <Activity size={18} className="text-green-500 animate-pulse hidden md:block" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 font-mono text-xs text-foreground/60 transition-colors duration-300">
            <div><span className="text-accent font-bold block mb-1">USER_ID:</span> Vikas Kumar</div>
            <div><span className="text-accent font-bold block mb-1">STATUS:</span> Married</div>
            <div><span className="text-accent font-bold block mb-1">CLASS:</span> AI/ML Architect</div>
            <div><span className="text-accent font-bold flex items-center gap-1 mb-1"><Cpu size={12}/> GEMINI_SDK:</span><span className="text-green-500 font-bold tracking-widest">v0.24.x</span></div>
            <div className="flex flex-col gap-1 lg:col-span-4 mt-2 pt-4 border-t border-foreground/10 transition-colors duration-300"><span className="text-accent font-bold flex items-center gap-1"><MapPin size={12}/> NODE_LOC:</span><span className="leading-relaxed">House No 159, Siya Enclave, Near Indian Patrol Pump, Dadri Railway Road, UP 203207</span></div>
          </div>
        </motion.div>
        <div className="relative">
          <div className="absolute left-8 md:left-1/2 top-0 bottom-0 w-px bg-foreground/10 -translate-x-1/2 transition-colors duration-300" />
          <motion.div className="absolute left-8 md:left-1/2 top-0 w-1 bg-gradient-to-b from-accent via-accent-secondary to-transparent -translate-x-1/2 shadow-[0_0_15px_var(--accent-glow)]" style={{ height: lineHeight }} />
          <div className="flex flex-col gap-16 md:gap-24 relative z-10">
            {experienceData.map((exp, index) => {
              const isEven = index % 2 === 0;
              return (
                <div key={exp.id} className={`flex flex-col md:flex-row items-center gap-8 ${isEven ? "md:flex-row" : "md:flex-row-reverse"}`}>
                  <div className={`w-full md:w-1/2 flex ${isEven ? "md:justify-end" : "md:justify-start"} pl-20 md:pl-0`}><motion.div initial={{ opacity: 0, x: isEven ? -50 : 50, rotateY: isEven ? -15 : 15 }} whileInView={{ opacity: 1, x: 0, rotateY: 0 }} viewport={{ once: true, margin: "-100px" }} transition={{ duration: 0.6, type: "spring", bounce: 0.3 }} className="w-full flex justify-center md:justify-end"><TimelineCard exp={exp} isEven={isEven} /></motion.div></div>
                  <motion.div initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true, margin: "-100px" }} transition={{ type: "spring", delay: 0.2 }} className={`absolute left-8 md:left-1/2 -translate-x-1/2 w-12 h-12 rounded-full border-2 flex items-center justify-center z-20 transition-colors duration-300 ${exp.isActive ? "bg-accent border-accent shadow-[0_0_20px_var(--accent-glow)] text-background" : "bg-background border-foreground/20 shadow-md text-foreground/50"}`}>{exp.icon}</motion.div>
                  <div className="hidden md:block md:w-1/2" />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

