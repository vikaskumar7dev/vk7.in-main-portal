import { githubConnector } from "@/lib/social-hub/connectors/github";
import { linkedinConnector } from "@/lib/social-hub/connectors/linkedin";
import { metaConnector } from "@/lib/social-hub/connectors/meta";
import { xConnector } from "@/lib/social-hub/connectors/x";
import { PlatformConnector, PlatformKey } from "@/lib/social-hub/types";

export const connectors: Record<PlatformKey, PlatformConnector> = {
  github: githubConnector,
  linkedin: linkedinConnector,
  meta: metaConnector,
  x: xConnector,
};

export function getConnector(platform: PlatformKey) {
  return connectors[platform];
}

