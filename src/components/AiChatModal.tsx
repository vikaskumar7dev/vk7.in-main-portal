"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Terminal, X, Send, Cpu, User, Trash2, ExternalLink, BrainCircuit, Database } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { toast } from "sonner";

import { usePortfolioData } from "@/components/data/PortfolioDataProvider";

interface AiChatModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type Message = {
  role: "ai" | "user";
  text: string;
};

const SUGGESTED_PROMPTS = [
  "Explain the niwas.ai architecture.",
  "How does this admin hub work?",
  "Tell me about your C# and .NET experience.",
  "Are you available for contract roles?"
];

export default function AiChatModal({ isOpen, onClose }: AiChatModalProps) {
  const { data } = usePortfolioData();
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showResources, setShowResources] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading, showResources]);

  useEffect(() => {
    if (!isOpen || isInitialized) return;

    setMessages([
      {
        role: "ai",
        text: `SYS_LOG: VikasKumar_AI_Agent initialized. Internal portfolio hub online with **${data.showcase.length || 3} showcase items** and **${data.socialLinks.length || 4} platform connectors** in scope.`,
      },
    ]);
    setIsInitialized(true);
    toast.success("Secure connection established.");
  }, [data.showcase.length, data.socialLinks.length, isInitialized, isOpen]);

  const handleSend = async (text: string) => {
    if (!text.trim()) return;

    const userMsg: Message = { role: "user", text };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMessages }),
      });

      if (!response.ok) throw new Error("Network response was not ok");

      const data = await response.json();
      setMessages((prev) => [...prev, { role: "ai", text: data.text }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "ai", text: "ERR_CONNECTION_DROPPED: Unable to reach the neural node. Please try again." },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([{ role: "ai", text: "MEMORY_WIPED. Awaiting new input parameters." }]);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div initial={{ opacity: 0, y: 40, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: 0.95, pointerEvents: "none" }} transition={{ type: "spring", damping: 25, stiffness: 300 }} style={{ transformOrigin: "bottom right" }} className="fixed bottom-6 right-6 md:bottom-10 md:right-10 w-[calc(100vw-3rem)] md:w-[420px] h-[600px] max-h-[85vh] bg-background/95 backdrop-blur-2xl rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.15)] border border-foreground/10 z-[9999] flex flex-col overflow-hidden transition-colors duration-300">
          <div className="bg-foreground/5 border-b border-foreground/10 p-4 flex flex-col shrink-0 z-20 relative transition-colors duration-300">
            <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-accent to-transparent opacity-50"></div>
            <div className="flex justify-between items-center w-full">
              <div className="flex items-center gap-3">
                <div className="p-1.5 bg-accent/10 border border-accent/20 rounded-md transition-colors duration-300"><Terminal size={16} className="text-accent" /></div>
                <div className="flex flex-col">
                  <span className="font-mono text-xs font-bold text-foreground tracking-widest uppercase transition-colors duration-300">VikasKumar.AI_Agent</span>
                  <span className="font-mono text-[9px] text-green-500 tracking-widest flex items-center gap-1 transition-colors duration-300"><div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div> Node Active</span>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => setShowResources(!showResources)} title="System Resources" className="text-foreground/50 hover:text-accent transition-colors p-1.5 rounded-md hover:bg-foreground/10"><BrainCircuit size={16} /></button>
                {messages.length > 1 ? <button onClick={clearChat} title="Clear Memory" className="text-foreground/50 hover:text-accent transition-colors p-1.5 rounded-md hover:bg-foreground/10"><Trash2 size={14} /></button> : null}
                <button onClick={onClose} className="text-foreground/50 hover:text-red-500 transition-colors p-1.5 rounded-md hover:bg-red-500/10"><X size={16} /></button>
              </div>
            </div>
            <AnimatePresence>
              {showResources ? (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                  <div className="pt-4 mt-3 border-t border-foreground/10 grid grid-cols-2 gap-2 transition-colors duration-300">
                    <a href="#projects" className="flex items-center gap-2 p-2 rounded-lg hover:bg-foreground/10 text-[10px] font-mono text-foreground/70 uppercase tracking-wider transition-colors duration-300"><Database size={12} className="text-accent" /> Showcase</a>
                    <a href="/admin" className="flex items-center gap-2 p-2 rounded-lg hover:bg-foreground/10 text-[10px] font-mono text-foreground/70 uppercase tracking-wider transition-colors duration-300"><Cpu size={12} className="text-accent-secondary" /> Admin Hub</a>
                    <a href={data.socialLinks.find((item) => item.platform === "github")?.url || "https://github.com/vikaskumar7dev"} target="_blank" className="col-span-2 flex items-center justify-between p-2 rounded-lg hover:bg-foreground/10 text-[10px] font-mono text-foreground/70 uppercase tracking-wider transition-colors duration-300"><span className="flex items-center gap-2"><Terminal size={12} /> View Full GitHub Log</span><ExternalLink size={12} /></a>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>

          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-5 bg-transparent scrollbar-thin scrollbar-thumb-foreground/20 scrollbar-track-transparent">
            {messages.map((msg, index) => (
              <motion.div initial={{ opacity: 0, x: msg.role === "user" ? 20 : -20 }} animate={{ opacity: 1, x: 0 }} key={index} className={`flex gap-3 max-w-[90%] ${msg.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"}`}>
                <div className={`shrink-0 w-7 h-7 rounded-md flex items-center justify-center border transition-colors duration-300 ${msg.role === "user" ? "bg-foreground/10 border-foreground/20 text-foreground/70" : "bg-accent/10 border-accent/20 text-accent shadow-[0_0_10px_var(--accent-glow)]"}`}>
                  {msg.role === "user" ? <User size={14} /> : <Cpu size={14} />}
                </div>
                <div className={`p-3 text-sm font-mono border transition-colors duration-300 ${msg.role === "user" ? "bg-foreground/5 text-foreground border-foreground/10 rounded-l-xl rounded-br-xl" : "bg-accent/5 text-foreground border-accent/20 rounded-r-xl rounded-bl-xl shadow-inner prose prose-sm dark:prose-invert prose-p:leading-relaxed prose-a:text-accent max-w-none"}`}>
                  {msg.role === "ai" ? <ReactMarkdown>{msg.text}</ReactMarkdown> : <span>{msg.text}</span>}
                </div>
              </motion.div>
            ))}
            {isLoading ? (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex gap-3 max-w-[85%] mr-auto">
                <div className="shrink-0 w-7 h-7 rounded-md flex items-center justify-center border bg-accent/10 border-accent/20 text-accent transition-colors duration-300"><Cpu size={14} className="animate-pulse" /></div>
                <div className="p-3 rounded-r-xl rounded-bl-xl bg-accent/5 border border-accent/20 flex items-center gap-2 transition-colors duration-300"><span className="text-[10px] font-mono text-accent uppercase tracking-widest">Processing Data</span></div>
              </motion.div>
            ) : null}
            <div ref={messagesEndRef} />
          </div>

          {messages.length === 1 ? (
            <div className="px-4 py-3 flex flex-wrap gap-2 bg-foreground/5 border-t border-foreground/10 transition-colors duration-300">
              {SUGGESTED_PROMPTS.map((prompt, i) => (
                <button key={i} onClick={() => handleSend(prompt)} className="text-[10px] font-mono text-left px-3 py-1.5 bg-background border border-foreground/20 text-foreground/60 rounded-md hover:bg-accent/10 hover:text-accent hover:border-accent/40 transition-colors duration-300">{prompt}</button>
              ))}
            </div>
          ) : null}

          <form onSubmit={(e) => { e.preventDefault(); handleSend(input); }} className="p-3 bg-background border-t border-foreground/10 shrink-0 relative z-10 transition-colors duration-300">
            <div className="relative flex items-center">
              <span className="absolute left-3 text-accent font-mono font-bold">&gt;</span>
              <input type="text" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Enter command..." disabled={isLoading} className="w-full bg-foreground/5 font-mono text-xs text-foreground placeholder-foreground/40 rounded-lg pl-8 pr-12 py-3.5 outline-none focus:ring-1 focus:ring-accent transition-colors duration-300 border border-foreground/20 disabled:opacity-50" />
              <button type="submit" disabled={!input.trim() || isLoading} className="absolute right-2 p-1.5 bg-accent/10 text-accent border border-accent/30 rounded-md hover:bg-accent hover:text-background disabled:opacity-50 disabled:hover:bg-accent/10 disabled:hover:text-accent transition-colors duration-300"><Send size={14} className="ml-0.5" /></button>
            </div>
          </form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

