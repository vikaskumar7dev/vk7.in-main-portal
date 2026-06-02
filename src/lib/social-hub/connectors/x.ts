import { PlatformConnector } from "@/lib/social-hub/types";
import { fetchJson, notConfiguredConnector } from "@/lib/social-hub/connectors/shared";

interface XUserResponse {
  data: {
    id: string;
    name: string;
    username: string;
    description?: string;
    profile_image_url?: string;
    public_metrics?: {
      followers_count: number;
      following_count: number;
      tweet_count: number;
    };
  };
}

interface XPostsResponse {
  data?: Array<{
    id: string;
    text: string;
    created_at: string;
    public_metrics?: {
      like_count: number;
      retweet_count: number;
      reply_count: number;
    };
  }>;
}

const fallback = notConfiguredConnector("x");

export const xConnector: PlatformConnector = {
  platform: "x",
  async connect(input) {
    return {
      username: input.identifier ?? null,
      hasAccessToken: Boolean(input.accessToken),
    };
  },
  async refreshAccess(context) {
    return {
      accessToken: context.accessToken,
      refreshToken: context.refreshToken,
    };
  },
  async syncProfile(context) {
    if (!context.accessToken || !context.account.identifier) {
      return fallback.syncProfile(context);
    }

    const response = await fetchJson<XUserResponse>(
      `https://api.x.com/2/users/by/username/${context.account.identifier}?user.fields=description,profile_image_url,public_metrics`,
      {
        headers: {
          Authorization: `Bearer ${context.accessToken}`,
        },
      },
    );

    const user = response.data;

    return {
      platform: "x",
      externalId: user.id,
      displayName: user.name,
      headline: `@${user.username}`,
      bio: user.description || null,
      avatarUrl: user.profile_image_url || null,
      profileUrl: `https://x.com/${user.username}`,
      metrics: user.public_metrics || {},
      raw: user as unknown as Record<string, unknown>,
    };
  },
  async syncContent(context) {
    if (!context.accessToken || !context.account.identifier) {
      return [];
    }

    const user = await fetchJson<XUserResponse>(
      `https://api.x.com/2/users/by/username/${context.account.identifier}?user.fields=description,profile_image_url,public_metrics`,
      {
        headers: {
          Authorization: `Bearer ${context.accessToken}`,
        },
      },
    );

    const posts = await fetchJson<XPostsResponse>(
      `https://api.x.com/2/users/${user.data.id}/tweets?max_results=5&tweet.fields=created_at,public_metrics`,
      {
        headers: {
          Authorization: `Bearer ${context.accessToken}`,
        },
      },
    );

    return (
      posts.data?.map((post, index) => ({
        platform: "x" as const,
        externalId: post.id,
        kind: "post",
        title: post.text.slice(0, 72),
        body: post.text,
        excerpt: post.text.slice(0, 140),
        url: `https://x.com/${context.account.identifier}/status/${post.id}`,
        imageUrl: null,
        publishedAt: post.created_at,
        metrics: post.public_metrics || {},
        raw: post as unknown as Record<string, unknown>,
        isHighlighted: index < 2,
      })) || []
    );
  },
  mapToShowcase(content, profile) {
    return content.slice(0, 2).map((item, index) => ({
      platform: "x" as const,
      sourceExternalId: item.externalId,
      title: item.title,
      summary: item.excerpt || profile.bio,
      url: item.url,
      imageUrl: profile.avatarUrl,
      badge: index === 0 ? "X Post" : "X",
      metrics: item.metrics,
    }));
  },
  getHealth(account) {
    return {
      status:
        account.accessTokenEncrypted && account.identifier ? "connected" : "disconnected",
      message:
        account.accessTokenEncrypted && account.identifier
          ? "X connector configured."
          : "Add an X bearer token and username.",
    };
  },
};

