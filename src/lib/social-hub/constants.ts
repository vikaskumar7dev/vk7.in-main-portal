import { PlatformKey } from "@/lib/social-hub/types";

export const PLATFORM_LABELS: Record<PlatformKey, string> = {
  github: "GitHub",
  linkedin: "LinkedIn",
  meta: "Meta / Instagram",
  x: "X",
};

export const DEFAULT_IDENTITY = {
  name: "Vikas Kumar",
  title: "AI Systems Architect",
  summary:
    "Engineering high-throughput backend platforms, cross-platform mobile ecosystems, and practical AI integrations from one unified stack.",
  location: "Dadri, Uttar Pradesh, India",
  email: "vikas@example.com",
  resumeUrl: "/resume.pdf",
};

export const FALLBACK_SHOWCASE = [
  {
    id: 1,
    platform: "github" as const,
    sourceExternalId: "showcase-niwas-ai",
    title: "niwas.ai / Propmatrix",
    summary:
      "AI-assisted real estate platform with backend architecture, mobile clients, and production-focused data flows.",
    url: "https://github.com/vikaskumar7dev",
    imageUrl: null,
    badge: "AI Systems",
    metrics: { stars: 0, forks: 0 },
    displayOrder: 0,
    isVisible: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 2,
    platform: "linkedin" as const,
    sourceExternalId: "showcase-aps-panel",
    title: "APS Admission Panel",
    summary:
      "High-traffic admissions workflow spanning web, mobile, and operational management tooling.",
    url: "https://www.linkedin.com/in/vikaskumar7dev/",
    imageUrl: null,
    badge: "Enterprise Web",
    metrics: {},
    displayOrder: 1,
    isVisible: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 3,
    platform: "meta" as const,
    sourceExternalId: "showcase-data-intel",
    title: "Data Intelligence Engine",
    summary:
      "Security-minded data discovery, lineage tracking, and PII-aware enterprise architecture work.",
    url: "https://github.com/vikaskumar7dev",
    imageUrl: null,
    badge: "Data Platform",
    metrics: {},
    displayOrder: 2,
    isVisible: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

