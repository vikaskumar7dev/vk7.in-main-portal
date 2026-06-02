"use client";

import { ThemeProvider, useTheme } from "next-themes";
import { ReactNode, useEffect, createContext, useContext, useState } from "react";
import { Toaster, toast } from "sonner";
import { Terminal } from "lucide-react";
import { MotionConfig } from "framer-motion";
import { Provider as WrapBalancerProvider } from "react-wrap-balancer";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";

import { PortfolioDataProvider } from "@/components/data/PortfolioDataProvider";

interface AiContextType {
  isAiOpen: boolean;
  toggleAi: () => void;
  hasUnreadMessage: boolean;
  setHasUnreadMessage: (val: boolean) => void;
}

const AiContext = createContext<AiContextType | undefined>(undefined);

export function useAi() {
  const context = useContext(AiContext);
  if (!context) throw new Error("useAi must be used within AiProvider");
  return context;
}

function ThemeAwareToaster() {
  const { resolvedTheme } = useTheme();

  return (
    <Toaster
      theme={resolvedTheme === "dark" ? "dark" : "light"}
      position="bottom-right"
      toastOptions={{
        className: "group !bg-white/80 dark:!bg-[#0a0a0a]/80 !backdrop-blur-2xl !border-slate-200 dark:!border-slate-800 !text-slate-900 dark:!text-white !shadow-[0_8px_30px_rgba(59,130,246,0.15)] dark:!shadow-[0_8px_30px_rgba(59,130,246,0.2)] !rounded-2xl",
        descriptionClassName: "!text-slate-500 dark:!text-slate-400 font-mono text-[10px] uppercase tracking-widest mt-1.5",
      }}
    />
  );
}

export default function Providers({ children }: { children: ReactNode }) {
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [hasUnreadMessage, setHasUnreadMessage] = useState(true);

  const toggleAi = () => {
    setIsAiOpen(!isAiOpen);
    if (!isAiOpen) setHasUnreadMessage(false);
  };

  useEffect(() => {
    const hasBooted = sessionStorage.getItem("system_booted");

    if (!hasBooted) {
      setTimeout(() => {
        toast("Unified platform hub ready", {
          description: "SYS_LOG: Public portfolio data is now served through the internal admin-backed API layer.",
          icon: <Terminal size={16} className="text-emerald-500 animate-pulse" />,
          duration: 5000,
        });
        sessionStorage.setItem("system_booted", "true");
      }, 1000);
    }
  }, []);

  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
      <AiContext.Provider value={{ isAiOpen, toggleAi, hasUnreadMessage, setHasUnreadMessage }}>
        <PortfolioDataProvider>
          <MotionConfig reducedMotion="user" transition={{ type: "spring", stiffness: 300, damping: 30 }}>
            <WrapBalancerProvider>
              {children}
              <ThemeAwareToaster />
              <Analytics mode="production" />
              <SpeedInsights />
            </WrapBalancerProvider>
          </MotionConfig>
        </PortfolioDataProvider>
      </AiContext.Provider>
    </ThemeProvider>
  );
}
