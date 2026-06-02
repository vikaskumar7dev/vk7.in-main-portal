import { PlatformConnector, PlatformConnectorInput, SyncContext } from "@/lib/social-hub/types";

export async function fetchJson<T>(
  input: string,
  init?: RequestInit & { allow404?: boolean },
) {
  const response = await fetch(input, {
    ...init,
    headers: {
      Accept: "application/json",
      ...(init?.headers || {}),
    },
    cache: "no-store",
  });

  if (!response.ok && !(init?.allow404 && response.status === 404)) {
    const message = await response.text();
    throw new Error(`${response.status} ${response.statusText}: ${message}`);
  }

  if (response.status === 404) {
    return null as T;
  }

  return (await response.json()) as T;
}

export function getMetadataValue<T>(
  input: PlatformConnectorInput | SyncContext,
  key: string,
  fallback: T,
) {
  const metadata = "account" in input ? input.account.metadata : input.metadata;
  return (metadata?.[key] as T | undefined) ?? fallback;
}

export function notConfiguredConnector(platform: PlatformConnector["platform"]): PlatformConnector {
  return {
    platform,
    async connect(input) {
      return {
        identifier: input.identifier ?? null,
        configured: Boolean(input.accessToken || input.identifier),
      };
    },
    async refreshAccess(context) {
      return {
        accessToken: context.accessToken,
        refreshToken: context.refreshToken,
      };
    },
    async syncProfile(context) {
      return {
        platform,
        externalId: context.account.identifier,
        displayName: context.account.displayName,
        headline: "Connector configured but provider-specific sync is unavailable.",
        bio: "Complete the provider credentials to ingest richer profile data.",
        avatarUrl: null,
        profileUrl: null,
        metrics: {},
        raw: {},
      };
    },
    async syncContent() {
      return [];
    },
    mapToShowcase() {
      return [];
    },
    getHealth(account) {
      return {
        status: account.identifier || account.accessTokenEncrypted ? "connected" : "disconnected",
        message: account.identifier || account.accessTokenEncrypted
          ? "Ready for sync once provider permissions are valid."
          : "Awaiting credentials.",
      };
    },
  };
}
