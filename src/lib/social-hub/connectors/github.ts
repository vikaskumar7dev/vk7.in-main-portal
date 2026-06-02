import { PlatformConnector } from "@/lib/social-hub/types";
import { fetchJson } from "@/lib/social-hub/connectors/shared";

interface GitHubProfile {
  login: string;
  name: string | null;
  bio: string | null;
  avatar_url: string | null;
  html_url: string;
  public_repos: number;
  followers: number;
  following: number;
  hireable: boolean | null;
}

interface GitHubRepo {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
  updated_at: string;
  homepage: string | null;
}

interface GitHubEvent {
  id: string;
  type: string;
  repo: { name: string };
  created_at: string;
  payload?: { commits?: Array<{ message: string }> };
}

export const githubConnector: PlatformConnector = {
  platform: "github",
  async connect(input) {
    if (!input.identifier) {
      throw new Error("GitHub username is required.");
    }

    return {
      username: input.identifier,
      canUseAuthenticatedRequests: Boolean(input.accessToken),
    };
  },
  async refreshAccess(context) {
    return {
      accessToken: context.accessToken,
      refreshToken: context.refreshToken,
    };
  },
  async syncProfile(context) {
    if (!context.account.identifier) {
      throw new Error("GitHub username is missing.");
    }

    const profileHeaders: Record<string, string> = {
      "User-Agent": "vikas-portfolio-social-hub",
    };

    if (context.accessToken) {
      profileHeaders.Authorization = `Bearer ${context.accessToken}`;
    }

    const profile = await fetchJson<GitHubProfile>(
      `https://api.github.com/users/${context.account.identifier}`,
      { headers: profileHeaders },
    );

    return {
      platform: "github",
      externalId: profile.login,
      displayName: profile.name || profile.login,
      headline: "GitHub profile",
      bio: profile.bio,
      avatarUrl: profile.avatar_url,
      profileUrl: profile.html_url,
      metrics: {
        publicRepos: profile.public_repos,
        followers: profile.followers,
        following: profile.following,
        hireable: profile.hireable,
      },
      raw: profile as unknown as Record<string, unknown>,
    };
  },
  async syncContent(context) {
    if (!context.account.identifier) {
      return [];
    }

    const headers: Record<string, string> = {
      "User-Agent": "vikas-portfolio-social-hub",
    };

    if (context.accessToken) {
      headers.Authorization = `Bearer ${context.accessToken}`;
    }

    const repos = await fetchJson<GitHubRepo[]>(
      `https://api.github.com/users/${context.account.identifier}/repos?sort=updated&per_page=6`,
      { headers },
    );
    const events = await fetchJson<GitHubEvent[]>(
      `https://api.github.com/users/${context.account.identifier}/events/public?per_page=6`,
      { headers, allow404: true },
    );

    const repoItems = repos.map((repo, index) => ({
      platform: "github" as const,
      externalId: `repo-${repo.id}`,
      kind: "repository",
      title: repo.name,
      body: repo.description,
      excerpt: repo.description,
      url: repo.homepage || repo.html_url,
      imageUrl: null,
      publishedAt: repo.updated_at,
      metrics: {
        stars: repo.stargazers_count,
        forks: repo.forks_count,
        language: repo.language,
      },
      raw: repo as unknown as Record<string, unknown>,
      isHighlighted: index < 3,
    }));

    const eventItems =
      events?.map((event, index) => ({
        platform: "github" as const,
        externalId: `event-${event.id}`,
        kind: "activity",
        title: event.repo.name.replace(`${context.account.identifier}/`, ""),
        body: event.payload?.commits?.[0]?.message || event.type,
        excerpt: event.payload?.commits?.[0]?.message || event.type,
        url: `https://github.com/${event.repo.name}`,
        imageUrl: null,
        publishedAt: event.created_at,
        metrics: { eventType: event.type },
        raw: event as unknown as Record<string, unknown>,
        isHighlighted: index === 0,
      })) || [];

    return [...repoItems, ...eventItems];
  },
  mapToShowcase(content, profile) {
    return content
      .filter((item) => item.kind === "repository" && item.isHighlighted)
      .slice(0, 3)
      .map((item, index) => ({
        platform: "github" as const,
        sourceExternalId: item.externalId,
        title: item.title,
        summary: item.excerpt || profile.bio,
        url: item.url,
        imageUrl: item.imageUrl,
        badge: index === 0 ? "Featured Repo" : "GitHub",
        metrics: item.metrics,
      }));
  },
  getHealth(account) {
    return {
      status: account.identifier ? "connected" : "disconnected",
      message: account.identifier
        ? "GitHub username configured and ready."
        : "Add a GitHub username to enable sync.",
    };
  },
};
