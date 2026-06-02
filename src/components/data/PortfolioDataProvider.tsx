"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

import { PublicSiteData } from "@/lib/social-hub/types";

const defaultData: PublicSiteData = {
  identity: {
    name: "Vikas Kumar",
    title: "AI Systems Architect",
    summary: "Building scalable backend systems, cross-platform apps, and AI-assisted workflows.",
    location: "Dadri, Uttar Pradesh, India",
    email: "vikas@example.com",
    resumeUrl: "/resume.pdf",
  },
  socialLinks: [],
  metrics: {
    projects: "40+",
    network: "Growing",
    systemLoad: 72,
    latestCommitRepo: null,
    latestCommitMessage: null,
    availability: "Available for new work",
  },
  showcase: [],
  platformSummaries: [],
};

const PortfolioDataContext = createContext<{
  data: PublicSiteData;
  loading: boolean;
}>({
  data: defaultData,
  loading: true,
});

export function PortfolioDataProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<PublicSiteData>(defaultData);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const response = await fetch("/api/public/site-data", { cache: "no-store" });
        if (!response.ok) {
          throw new Error("Failed to load public site data");
        }
        const next = (await response.json()) as PublicSiteData;
        if (active) {
          setData(next);
        }
      } catch {
        if (active) {
          setData(defaultData);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      active = false;
    };
  }, []);

  const value = useMemo(() => ({ data, loading }), [data, loading]);

  return (
    <PortfolioDataContext.Provider value={value}>
      {children}
    </PortfolioDataContext.Provider>
  );
}

export function usePortfolioData() {
  return useContext(PortfolioDataContext);
}

