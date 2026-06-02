import { DEFAULT_IDENTITY, PLATFORM_LABELS } from "@/lib/social-hub/constants";
import { getConnector } from "@/lib/social-hub/connectors";
import {
  createSyncRun,
  ensureAdminUser,
  finishSyncRun,
  getDecryptedTokens,
  getPlatformAccount,
  insertProfileSnapshot,
  listContentItems,
  listLatestProfiles,
  listPlatformAccounts,
  listShowcaseItems,
  listSyncRuns,
  replacePlatformContent,
  updateShowcaseItem,
  upsertPlatformAccount,
  upsertShowcaseItems,
} from "@/lib/social-hub/repository";
import { formatMetric } from "@/lib/social-hub/helpers";
import {
  DashboardData,
  PlatformConnectorInput,
  PlatformKey,
  PublicSiteData,
} from "@/lib/social-hub/types";

export async function bootstrapAdmin() {
  await ensureAdminUser(process.env.ADMIN_USERNAME || "vikaskumar7dev");
}

export async function getDashboardData(): Promise<DashboardData> {
  const [accounts, showcaseItems, runs, profiles] = await Promise.all([
    listPlatformAccounts(),
    listShowcaseItems(),
    listSyncRuns(8),
    listLatestProfiles(),
  ]);

  const lastSyncAt =
    accounts
      .map((account) => account.lastSyncAt)
      .filter(Boolean)
      .sort()
      .at(-1) || null;

  const githubProfile = profiles.find((profile) => profile.platform === "github");

  return {
    totalPlatforms: accounts.length,
    connectedPlatforms: accounts.filter((account) => account.status === "connected").length,
    visibleShowcaseItems: showcaseItems.filter((item) => item.isVisible).length,
    lastSyncAt,
    topMetrics: [
      {
        label: "Public Projects",
        value: formatMetric(githubProfile?.metrics.publicRepos, "3"),
      },
      {
        label: "Visible Showcase",
        value: String(showcaseItems.filter((item) => item.isVisible).length),
      },
      {
        label: "Healthy Connectors",
        value: String(accounts.filter((item) => item.status === "connected").length),
      },
    ],
    platformHealth: accounts.map((account) => ({
      platform: account.platform,
      status: account.status,
      label: PLATFORM_LABELS[account.platform],
      lastSyncAt: account.lastSyncAt,
      lastError: account.lastError,
    })),
    recentSyncRuns: runs,
  };
}

export async function connectPlatform(
  platform: PlatformKey,
  input: PlatformConnectorInput,
) {
  const connector = getConnector(platform);
  const metadata = await connector.connect(input);

  return upsertPlatformAccount({
    platform,
    displayName: PLATFORM_LABELS[platform],
    identifier: input.identifier ?? null,
    status: "connected",
    accessToken: input.accessToken ?? null,
    refreshToken: input.refreshToken ?? null,
    metadata: {
      ...(input.metadata || {}),
      ...metadata,
    },
    lastError: null,
  });
}

export async function syncPlatform(platform: PlatformKey) {
  const connector = getConnector(platform);
  const account = await getPlatformAccount(platform);

  if (!account) {
    throw new Error("Platform is not configured yet.");
  }

  const run = await createSyncRun(platform);
  const existingTokens = await getDecryptedTokens(account);

  try {
    await upsertPlatformAccount({
      platform,
      displayName: account.displayName,
      identifier: account.identifier,
      status: "syncing",
      accessToken: existingTokens.accessToken,
      refreshToken: existingTokens.refreshToken,
      metadata: account.metadata,
      lastError: null,
      lastSyncAt: account.lastSyncAt,
    });

    const refreshed = await connector.refreshAccess({
      account,
      ...existingTokens,
    });

    const context = {
      account,
      accessToken: refreshed.accessToken,
      refreshToken: refreshed.refreshToken,
    };

    const profile = await connector.syncProfile(context);
    const content = await connector.syncContent(context);
    const showcase = connector.mapToShowcase(content, profile);

    await insertProfileSnapshot(profile);
    await replacePlatformContent(platform, content);
    await upsertShowcaseItems(
      showcase.map((item, index) => ({
        ...item,
        defaultVisible: platform === "github" ? index < 2 : index === 0,
        defaultOrder: index,
      })),
    );

    const updatedAccount = await upsertPlatformAccount({
      platform,
      displayName: account.displayName,
      identifier: account.identifier,
      status: "connected",
      accessToken: refreshed.accessToken,
      refreshToken: refreshed.refreshToken,
      metadata: account.metadata,
      lastError: null,
      lastSyncAt: new Date().toISOString(),
    });

    await finishSyncRun(run.id, {
      status: "success",
      summary: {
        contentCount: content.length,
        showcaseCount: showcase.length,
        syncedProfile: profile.displayName,
      },
    });

    return updatedAccount;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown sync error";
    await upsertPlatformAccount({
      platform,
      displayName: account.displayName,
      identifier: account.identifier,
      status: "needs_attention",
      accessToken: existingTokens.accessToken,
      refreshToken: existingTokens.refreshToken,
      metadata: account.metadata,
      lastError: message,
      lastSyncAt: account.lastSyncAt,
    });
    await finishSyncRun(run.id, {
      status: "failed",
      errorMessage: message,
    });
    throw error;
  }
}

export async function getAdminPlatforms() {
  const accounts = await listPlatformAccounts();

  return accounts.map((account) => {
    const connector = getConnector(account.platform);
    const health = connector.getHealth(account);
    return {
      ...account,
      health,
    };
  });
}

export async function getAdminContent() {
  return listContentItems();
}

export async function patchShowcaseItem(
  id: number,
  patch: Parameters<typeof updateShowcaseItem>[1],
) {
  return updateShowcaseItem(id, patch);
}

export async function getPublicSiteData(): Promise<PublicSiteData> {
  const [profiles, showcaseItems, accounts, contentItems] = await Promise.all([
    listLatestProfiles(),
    listShowcaseItems(true),
    listPlatformAccounts(),
    listContentItems(),
  ]);

  const githubProfile = profiles.find((profile) => profile.platform === "github");
  const linkedinProfile = profiles.find((profile) => profile.platform === "linkedin");
  const metaProfile = profiles.find((profile) => profile.platform === "meta");
  const xProfile = profiles.find((profile) => profile.platform === "x");
  const latestGithubActivity = contentItems.find(
    (item) => item.platform === "github" && item.kind === "activity",
  );

  const platformSummaries = profiles.map((profile) => ({
    platform: profile.platform,
    label: PLATFORM_LABELS[profile.platform],
    headline: profile.headline,
    metricLabel:
      profile.platform === "github"
        ? "Repos"
        : profile.platform === "linkedin"
          ? "Identity"
          : profile.platform === "meta"
            ? "Followers"
            : "Posts",
    metricValue:
      profile.platform === "github"
        ? formatMetric(profile.metrics.publicRepos, "0")
        : profile.platform === "linkedin"
          ? profile.displayName
          : profile.platform === "meta"
            ? formatMetric(profile.metrics.followers, "0")
            : formatMetric(profile.metrics.tweet_count, "0"),
    url: profile.profileUrl,
  }));

  return {
    identity: {
      ...DEFAULT_IDENTITY,
      title: linkedinProfile?.headline || githubProfile?.headline || DEFAULT_IDENTITY.title,
      summary: githubProfile?.bio || linkedinProfile?.bio || DEFAULT_IDENTITY.summary,
      email: process.env.PUBLIC_CONTACT_EMAIL || DEFAULT_IDENTITY.email,
    },
    socialLinks: [
      {
        platform: "github",
        label: "GitHub",
        url: githubProfile?.profileUrl || "https://github.com/vikaskumar7dev",
        value: `${formatMetric(githubProfile?.metrics.publicRepos, "40")} repos`,
      },
      {
        platform: "linkedin",
        label: "LinkedIn",
        url: linkedinProfile?.profileUrl || "https://www.linkedin.com/in/vikaskumar7dev/",
        value: linkedinProfile?.headline || "Professional profile",
      },
      {
        platform: "meta",
        label: "Meta",
        url: metaProfile?.profileUrl || "https://instagram.com",
        value: `${formatMetric(metaProfile?.metrics.followers, "0")} audience`,
      },
      {
        platform: "x",
        label: "X",
        url: xProfile?.profileUrl || "https://x.com/vikaskumar7dev",
        value: `${formatMetric(xProfile?.metrics.tweet_count, "0")} posts`,
      },
    ],
    metrics: {
      projects: formatMetric(githubProfile?.metrics.publicRepos, "40+"),
      network: formatMetric(githubProfile?.metrics.followers, "Growing"),
      systemLoad: 72,
      latestCommitRepo: latestGithubActivity?.title || null,
      latestCommitMessage: latestGithubActivity?.excerpt || null,
      availability:
        (githubProfile?.metrics.hireable as boolean | null) === false
          ? "Open for new opportunities"
          : "Available for new work",
    },
    showcase: showcaseItems,
    platformSummaries:
      platformSummaries.length > 0
        ? platformSummaries
        : accounts.map((account) => ({
            platform: account.platform,
            label: PLATFORM_LABELS[account.platform],
            headline: null,
            metricLabel: "Status",
            metricValue: account.status,
            url: null,
          })),
  };
}

