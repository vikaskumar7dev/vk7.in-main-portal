"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Sparkles, Copy, CheckCircle2, Terminal, Send, Activity, Github } from "lucide-react";
import { toast } from "sonner";

import { usePortfolioData } from "@/components/data/PortfolioDataProvider";

export default function ContactCTA() {
  const { data } = usePortfolioData();
  const [selectedIntent, setSelectedIntent] = useState<string>("contract");
  const [generatedText, setGeneratedText] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [tokens, setTokens] = useState(0);

  const emailAddress = data.identity.email;

  const templates: Record<string, string> = {
    contract: `Hi Vikas,\n\nI reviewed your unified portfolio showcase and was impressed by the backend architecture and cross-platform execution. We have a contract opportunity that aligns with your Next.js, admin platform, and API integration experience.\n\nCan we schedule a short technical discussion this week?`,
    fulltime: `Hi Vikas,\n\nYour work across platform integrations, admin tooling, and production-ready architecture stood out. We are hiring for a full-time engineering role that matches this profile well.\n\nWould you be open to a quick introduction call?`,
    consulting: `Hi Vikas,\n\nWe are evaluating how to unify multiple APIs and operational dashboards into one internal platform. Your portfolio reflects exactly the kind of systems thinking we need.\n\nLet me know if you are available for consulting support.`
  };

  const handleGenerate = () => {
    if (isGenerating) return;
    setIsGenerating(true);
    setGeneratedText("");
    setTokens(0);

    const targetText = templates[selectedIntent];
    let currentIndex = 0;

    const typingInterval = setInterval(() => {
      if (currentIndex <= targetText.length) {
        setGeneratedText(targetText.slice(0, currentIndex));
        setTokens(Math.floor(currentIndex / 4));
        currentIndex += 3;
      } else {
        clearInterval(typingInterval);
        setIsGenerating(false);
      }
    }, 15);
  };

  const handleCopy = () => {
    if (!generatedText) return;
    navigator.clipboard.writeText(generatedText);
    setCopied(true);
    toast.success("Transmission copied to clipboard!");
    setTimeout(() => setCopied(false), 3000);
  };

  const handleSendEmail = () => {
    const subject = encodeURIComponent(`Portfolio Inquiry: ${selectedIntent}`);
    const body = encodeURIComponent(generatedText || "Hi Vikas, I'd like to connect regarding an opportunity.");
    window.location.href = `mailto:${emailAddress}?subject=${subject}&body=${body}`;
  };

  return (
    <section id="contact" className="py-32 relative z-10 w-full overflow-hidden transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-6 md:px-12 lg:px-20 relative z-10">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <motion.div initial={{ opacity: 0, x: -40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: "-100px" }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-foreground/10 bg-background/50 backdrop-blur-md shadow-sm mb-8 transition-colors duration-300">
              <Terminal size={14} className="text-accent" />
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-foreground/60 transition-colors duration-300">SYSTEM.HANDSHAKE</span>
            </div>
            <h2 className="text-5xl md:text-7xl font-black text-foreground tracking-tighter mb-6 leading-[0.95] transition-colors duration-300">
              Ready to <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent to-accent-secondary">initialize?</span>
            </h2>
            <p className="text-lg text-foreground/60 font-medium mb-10 max-w-md transition-colors duration-300">
              {data.metrics.availability}. Reach out directly or generate a starter message below.
            </p>
            <div className="flex items-center gap-6 mb-12">
              <div className="flex items-center gap-3 px-4 py-2.5 bg-foreground/5 border border-foreground/10 rounded-xl shadow-sm transition-colors duration-300">
                <Github size={18} className="text-foreground/70 transition-colors duration-300" />
                <div className="flex flex-col">
                  <span className="text-[9px] font-mono text-foreground/50 uppercase tracking-widest transition-colors duration-300">Portfolio Status</span>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-foreground transition-colors duration-300">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.8)]" />
                    {data.metrics.availability}
                  </div>
                </div>
              </div>
            </div>
            <a href={`mailto:${emailAddress}`} className="group relative inline-flex items-center gap-3 px-8 py-4 bg-foreground text-background font-bold rounded-2xl overflow-hidden transition-all hover:scale-105 shadow-[0_10px_30px_rgba(0,0,0,0.1)] duration-300">
              <Mail size={18} className="relative z-10" />
              <span className="relative z-10">Direct Connect</span>
              <div className="absolute inset-0 bg-accent translate-y-[100%] group-hover:translate-y-0 transition-transform duration-300 ease-out" />
            </a>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-100px" }} className="relative w-full max-w-lg mx-auto bg-background/60 backdrop-blur-2xl border border-foreground/10 p-6 rounded-3xl shadow-[0_20px_60px_rgba(0,0,0,0.05)] transition-colors duration-300">
            <div className="flex items-start justify-between mb-6 border-b border-foreground/10 pb-4 transition-colors duration-300">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-accent-secondary/10 text-accent-secondary rounded-xl transition-colors duration-300"><Sparkles size={18} /></div>
                <div>
                  <h3 className="text-sm font-bold text-foreground transition-colors duration-300">AI Transmission Drafter</h3>
                  <p className="text-[10px] font-mono text-foreground/50 uppercase tracking-widest transition-colors duration-300">Admin-aware outreach helper</p>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2 mb-4">
              {[
                { id: "contract", label: "Contract" },
                { id: "fulltime", label: "Full-Time" },
                { id: "consulting", label: "Consulting" }
              ].map((intent) => (
                <button key={intent.id} onClick={() => setSelectedIntent(intent.id)} className={`py-2.5 px-2 text-xs font-bold rounded-xl transition-colors duration-300 border ${selectedIntent === intent.id ? "bg-accent/10 border-accent/30 text-accent shadow-sm" : "bg-foreground/5 border-foreground/10 text-foreground/50 hover:bg-foreground/10"}`}>
                  {intent.label}
                </button>
              ))}
            </div>
            <div className="relative w-full h-48 bg-background border border-foreground/10 rounded-2xl p-4 overflow-y-auto mb-2 transition-colors duration-300 shadow-inner">
              {!generatedText && !isGenerating ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-foreground/40 transition-colors duration-300">
                  <Activity size={24} className="mb-2 opacity-50" />
                  <span className="text-xs font-mono">Awaiting Generation Parameters</span>
                </div>
              ) : (
                <p className="text-sm text-foreground/80 font-mono whitespace-pre-wrap leading-relaxed transition-colors duration-300">
                  {generatedText}
                  {isGenerating && <span className="inline-block w-2 h-4 bg-accent ml-1 animate-pulse" />}
                </p>
              )}
            </div>
            <div className="flex justify-end mb-4 px-2">
              <span className="text-[9px] font-mono text-foreground/50 uppercase tracking-widest transition-colors duration-300">{tokens > 0 ? `Tokens Streamed: ${tokens}` : "Idle"}</span>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={handleGenerate} disabled={isGenerating} className="flex-1 py-3.5 bg-foreground text-background text-xs font-bold rounded-xl hover:bg-foreground/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 duration-300">
                {isGenerating ? <Activity size={14} className="animate-spin" /> : <Terminal size={14} />}
                {isGenerating ? "Processing Request..." : "Generate Template"}
              </button>
              <AnimatePresence>
                {generatedText && !isGenerating ? (
                  <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex gap-2">
                    <button onClick={handleCopy} className="p-3.5 bg-foreground/5 border border-foreground/10 text-foreground/70 rounded-xl hover:text-accent hover:border-accent/30 transition-colors duration-300" title="Copy to Clipboard">
                      {copied ? <CheckCircle2 size={16} className="text-emerald-500" /> : <Copy size={16} />}
                    </button>
                    <button onClick={handleSendEmail} className="p-3.5 bg-accent/10 border border-accent/30 text-accent rounded-xl hover:bg-accent/20 transition-colors duration-300" title="Open Mail Client">
                      <Send size={16} />
                    </button>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

