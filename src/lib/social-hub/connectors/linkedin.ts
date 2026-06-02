import { PlatformConnector } from "@/lib/social-hub/types";
import { fetchJson, getMetadataValue, notConfiguredConnector } from "@/lib/social-hub/connectors/shared";
import { stripHtml } from "@/lib/social-hub/helpers";

interface LinkedInUserInfo {
  sub: string;
  name?: string;
  given_name?: string;
  family_name?: string;
  picture?: string;
  email?: string;
  locale?: string;
}

const fallback = notConfiguredConnector("linkedin");

export const linkedinConnector: PlatformConnector = {
  platform: "linkedin",
  async connect(input) {
    return {
      identifier: input.identifier ?? null,
      hasAccessToken: Boolean(input.accessToken),
      profileUrl:
        (input.metadata?.profileUrl as string | undefined) ||
        (input.identifier ? `https://www.linkedin.com/in/${input.identifier}/` : null),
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

    const userInfo = await fetchJson<LinkedInUserInfo>(
      "https://api.linkedin.com/v2/userinfo",
      {
        headers: {
          Authorization: `Bearer ${context.accessToken}`,
        },
      },
    );

    const headline = getMetadataValue(context, "headline", null as string | null);
    const bio = stripHtml(getMetadataValue(context, "bio", null as string | null));

    return {
      platform: "linkedin",
      externalId: userInfo.sub || context.account.identifier,
      displayName:
        userInfo.name ||
        [userInfo.given_name, userInfo.family_name].filter(Boolean).join(" ") ||
        context.account.displayName,
      headline,
      bio,
      avatarUrl: userInfo.picture || null,
      profileUrl:
        getMetadataValue(context, "profileUrl", null as string | null) ||
        (context.account.identifier
          ? `https://www.linkedin.com/in/${context.account.identifier}/`
          : null),
      metrics: {
        locale: userInfo.locale || null,
        email: userInfo.email || null,
      },
      raw: userInfo as unknown as Record<string, unknown>,
    };
  },
  async syncContent(context) {
    const manuallyCurated = getMetadataValue(context, "recentItems", [] as Array<Record<string, unknown>>);

    return manuallyCurated.slice(0, 4).map((item, index) => ({
      platform: "linkedin" as const,
      externalId: String(item.externalId || `linkedin-manual-${index}`),
      kind: String(item.kind || "profile_update"),
      title: String(item.title || "LinkedIn highlight"),
      body: stripHtml((item.body as string | undefined) || null),
      excerpt: stripHtml((item.excerpt as string | undefined) || null),
      url:
        String(
          item.url ||
            getMetadataValue(context, "profileUrl", "https://www.linkedin.com/"),
        ),
      imageUrl: (item.imageUrl as string | undefined) || null,
      publishedAt: (item.publishedAt as string | undefined) || null,
      metrics: (item.metrics as Record<string, unknown>) || {},
      raw: item,
      isHighlighted: index < 2,
    }));
  },
  mapToShowcase(content, profile) {
    if (content.length) {
      return content.slice(0, 2).map((item, index) => ({
        platform: "linkedin" as const,
        sourceExternalId: item.externalId,
        title: item.title,
        summary: item.excerpt || profile.headline || profile.bio,
        url: item.url,
        imageUrl: item.imageUrl || profile.avatarUrl,
        badge: index === 0 ? "LinkedIn Highlight" : "LinkedIn",
        metrics: item.metrics,
      }));
    }

    if (!profile.profileUrl) {
      return [];
    }

    return [
      {
        platform: "linkedin" as const,
        sourceExternalId: profile.externalId || "linkedin-profile",
        title: profile.displayName,
        summary: profile.headline || profile.bio,
        url: profile.profileUrl,
        imageUrl: profile.avatarUrl,
        badge: "LinkedIn",
        metrics: profile.metrics,
      },
    ];
  },
  getHealth(account) {
    return {
      status:
        account.accessTokenEncrypted || account.identifier ? "connected" : "disconnected",
      message:
        account.accessTokenEncrypted || account.identifier
          ? "LinkedIn connector configured."
          : "Add a LinkedIn token or profile identifier.",
    };
  },
};

