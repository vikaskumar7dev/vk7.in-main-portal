import { buildPublicHubData } from "@/lib/social-hub/hub-content";
import { getPublicSiteData } from "@/lib/social-hub/service";

export async function getPublicHubData() {
  const siteData = await getPublicSiteData();
  return buildPublicHubData(siteData);
}
