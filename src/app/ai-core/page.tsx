import type { Metadata } from "next";

import HubPageTemplate from "@/components/sections/HubPageTemplate";
import { getPublicHubData } from "@/lib/social-hub/public-content";

export const metadata: Metadata = {
  title: "AI Core",
  description:
    "Applied AI modules, context assembly, and workflow patterns connected to the Vikas Kumar platform hub.",
};

export default async function AiCorePage() {
  const data = await getPublicHubData();

  return (
    <HubPageTemplate
      page={data.pages["ai-core"]}
      directory={data.directory}
    />
  );
}
