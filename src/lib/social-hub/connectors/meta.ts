import { PlatformConnector } from "@/lib/social-hub/types";
import { fetchJson, getMetadataValue, notConfiguredConnector } from "@/lib/social-hub/connectors/shared";

interface MetaProfileResponse {
  id: string;
  name?: string;
  biography?: string;
  followers_count?: number;
  media_count?: number;
  profile_picture_url?: string;
  website?: string;
}

interface MetaMediaItem {
  id: string;
  caption?: string;
  media_type?: string;
  media_url?: string;
  permalink?: string;
  timestamp?: string;
}

const fallback = notConfiguredConnector("meta");

export const metaConnector: PlatformConnector = {
  platform: "meta",
  async connect(input) {
    return {
      profileId:
        input.identifier || (input.metadata?.instagramBusinessId as string | undefined) || null,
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
    if (!context.accessToken) {
      return fallback.syncProfile(context);
    }

    const profileId =
      context.account.identifier ||
      getMetadataValue(context, "instagramBusinessId", null as string | null);

    if (!profileId) {
      return fallback.syncProfile(context);
    }

    const profile = await fetchJson<MetaProfileResponse>(
      `https://graph.facebook.com/v21.0/${profileId}?fields=id,name,biography,followers_count,media_count,profile_picture_url,website&access_token=${context.accessToken}`,
    );

    return {
      platform: "meta",
      externalId: profile.id,
      displayName: profile.name || context.account.displayName,
      headline: "Meta / Instagram profile",
      bio: profile.biography || null,
      avatarUrl: profile.profile_picture_url || null,
      profileUrl: profile.website || getMetadataValue(context, "profileUrl", null as string | null),
      metrics: {
        followers: profile.followers_count ?? null,
        mediaCount: profile.media_count ?? null,
      },
      raw: profile as unknown as Record<string, unknown>,
    };
  },
  async syncContent(context) {
    if (!context.accessToken) {
      return [];
    }

    const profileId =
      context.account.identifier ||
      getMetadataValue(context, "instagramBusinessId", null as string | null);

    if (!profileId) {
      return [];
    }

    const response = await fetchJson<{ data: MetaMediaItem[] }>(
      `https://graph.facebook.com/v21.0/${profileId}/media?fields=id,caption,media_type,media_url,permalink,timestamp&access_token=${context.accessToken}`,
    );

    return response.data.slice(0, 6).map((item, index) => ({
      platform: "meta" as const,
      externalId: item.id,
      kind: item.media_type || "media",
      title: item.caption?.split("\n")[0]?.slice(0, 80) || "Instagram post",
      body: item.caption || null,
      excerpt: item.caption?.slice(0, 140) || null,
      url: item.permalink || getMetadataValue(context, "profileUrl", "https://instagram.com"),
      imageUrl: item.media_url || null,
      publishedAt: item.timestamp || null,
      metrics: { mediaType: item.media_type || "media" },
      raw: item as unknown as Record<string, unknown>,
      isHighlighted: index < 2,
    }));
  },
  mapToShowcase(content, profile) {
    return content.slice(0, 2).map((item, index) => ({
      platform: "meta" as const,
      sourceExternalId: item.externalId,
      title: item.title,
      summary: item.excerpt || profile.bio,
      url: item.url,
      imageUrl: item.imageUrl || profile.avatarUrl,
      badge: index === 0 ? "Instagram Spotlight" : "Meta",
      metrics: item.metrics,
    }));
  },
  getHealth(account) {
    return {
      status: account.accessTokenEncrypted ? "connected" : "disconnected",
      message: account.accessTokenEncrypted
        ? "Meta connector configured."
        : "Add a Meta Graph API token and profile ID.",
    };
  },
};

