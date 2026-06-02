export type PlatformKey = "github" | "linkedin" | "meta" | "x";

export type PlatformStatus =
  | "disconnected"
  | "connected"
  | "needs_attention"
  | "syncing";

export interface PlatformAccount {
  id: number;
  platform: PlatformKey;
  displayName: string;
  identifier: string | null;
  status: PlatformStatus;
  accessTokenEncrypted: string | null;
  refreshTokenEncrypted: string | null;
  metadata: Record<string, unknown>;
  lastSyncAt: string | null;
  lastError: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PlatformProfileSnapshot {
  id: number;
  platform: PlatformKey;
  externalId: string | null;
  displayName: string;
  headline: string | null;
  bio: string | null;
  avatarUrl: string | null;
  profileUrl: string | null;
  metrics: Record<string, unknown>;
  raw: Record<string, unknown>;
  syncedAt: string;
}

export interface PlatformContentItem {
  id?: number;
  platform: PlatformKey;
  externalId: string;
  kind: string;
  title: string;
  body: string | null;
  excerpt: string | null;
  url: string;
  imageUrl: string | null;
  publishedAt: string | null;
  metrics: Record<string, unknown>;
  raw: Record<string, unknown>;
  isHighlighted: boolean;
}

export interface ShowcaseItem {
  id: number;
  platform: PlatformKey;
  sourceExternalId: string;
  title: string;
  summary: string | null;
  url: string;
  imageUrl: string | null;
  badge: string | null;
  metrics: Record<string, unknown>;
  displayOrder: number;
  isVisible: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SyncRun {
  id: number;
  platform: PlatformKey;
  status: "running" | "success" | "failed";
  errorMessage: string | null;
  summary: Record<string, unknown>;
  startedAt: string;
  finishedAt: string | null;
}

export interface PlatformConnectorInput {
  identifier?: string | null;
  accessToken?: string | null;
  refreshToken?: string | null;
  metadata?: Record<string, unknown>;
}

export interface SyncContext {
  account: PlatformAccount;
  accessToken: string | null;
  refreshToken: string | null;
}

export interface ConnectorSyncResult {
  profile: Omit<PlatformProfileSnapshot, "id" | "syncedAt">;
  content: PlatformContentItem[];
  showcase: Omit<
    ShowcaseItem,
    "id" | "createdAt" | "updatedAt" | "displayOrder" | "isVisible"
  >[];
  summary: Record<string, unknown>;
}

export interface PlatformConnector {
  platform: PlatformKey;
  connect(input: PlatformConnectorInput): Promise<Record<string, unknown>>;
  refreshAccess(context: SyncContext): Promise<{
    accessToken: string | null;
    refreshToken: string | null;
  }>;
  syncProfile(context: SyncContext): Promise<ConnectorSyncResult["profile"]>;
  syncContent(context: SyncContext): Promise<ConnectorSyncResult["content"]>;
  mapToShowcase(
    content: ConnectorSyncResult["content"],
    profile: ConnectorSyncResult["profile"],
  ): ConnectorSyncResult["showcase"];
  getHealth(account: PlatformAccount): {
    status: PlatformStatus;
    message: string;
  };
}

export interface DashboardData {
  totalPlatforms: number;
  connectedPlatforms: number;
  visibleShowcaseItems: number;
  lastSyncAt: string | null;
  topMetrics: Array<{ label: string; value: string }>;
  platformHealth: Array<{
    platform: PlatformKey;
    status: PlatformStatus;
    label: string;
    lastSyncAt: string | null;
    lastError: string | null;
  }>;
  recentSyncRuns: SyncRun[];
}

export interface PublicSiteData {
  identity: {
    name: string;
    title: string;
    summary: string;
    location: string;
    email: string;
    resumeUrl: string;
  };
  socialLinks: Array<{
    platform: PlatformKey;
    label: string;
    url: string;
    value: string;
  }>;
  metrics: {
    projects: string;
    network: string;
    systemLoad: number;
    latestCommitRepo: string | null;
    latestCommitMessage: string | null;
    availability: string;
  };
  showcase: ShowcaseItem[];
  platformSummaries: Array<{
    platform: PlatformKey;
    label: string;
    headline: string | null;
    metricLabel: string;
    metricValue: string;
    url: string | null;
  }>;
}

export type HubPageKey =
  | "ecosystems"
  | "projects"
  | "ai-core"
  | "platform-hub";

export interface HubStat {
  label: string;
  value: string;
  detail: string;
}

export interface HubLink {
  label: string;
  href: string;
  variant?: "primary" | "secondary";
}

export interface HubFeature {
  id: string;
  title: string;
  summary: string;
  tag: string;
  bullets: string[];
  href?: string;
}

export interface HubSection {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  features: HubFeature[];
}

export interface HubTimelineItem {
  phase: string;
  title: string;
  summary: string;
}

export interface HubPageData {
  slug: HubPageKey;
  eyebrow: string;
  title: string;
  description: string;
  stats: HubStat[];
  links: HubLink[];
  sections: HubSection[];
  timeline: HubTimelineItem[];
  spotlight: {
    title: string;
    description: string;
    items: Array<{
      label: string;
      value: string;
    }>;
  };
}

export interface HubDirectoryItem {
  slug: HubPageKey;
  title: string;
  eyebrow: string;
  summary: string;
  href: string;
  accent: string;
}

export interface PublicHubData {
  directory: HubDirectoryItem[];
  pages: Record<HubPageKey, HubPageData>;
}

