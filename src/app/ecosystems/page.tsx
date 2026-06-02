import type { Metadata } from "next";

import HubPageTemplate from "@/components/sections/HubPageTemplate";
import { getPublicHubData } from "@/lib/social-hub/public-content";

export const metadata: Metadata = {
  title: "Ecosystems",
  description:
    "Cross-platform ecosystems, shared delivery layers, and connected platform signals inside the Vikas Kumar portfolio.",
};

export default async function EcosystemsPage() {
  const data = await getPublicHubData();

  return (
    <HubPageTemplate
      page={data.pages.ecosystems}
      directory={data.directory}
    />
  );
}
