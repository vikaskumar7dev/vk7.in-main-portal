import type { Metadata } from "next";

import HubPageTemplate from "@/components/sections/HubPageTemplate";
import { getPublicHubData } from "@/lib/social-hub/public-content";

export const metadata: Metadata = {
  title: "Platform Hub",
  description:
    "Backend structure, public APIs, and admin delivery surfaces that power the Vikas Kumar portfolio.",
};

export default async function PlatformHubPage() {
  const data = await getPublicHubData();

  return (
    <HubPageTemplate
      page={data.pages["platform-hub"]}
      directory={data.directory}
    />
  );
}
