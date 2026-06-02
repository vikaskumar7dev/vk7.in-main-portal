import type { Metadata } from "next";

import HubPageTemplate from "@/components/sections/HubPageTemplate";
import { getPublicHubData } from "@/lib/social-hub/public-content";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "A managed projects route powered by the unified showcase layer inside the Vikas Kumar portfolio.",
};

export default async function ProjectsPage() {
  const data = await getPublicHubData();

  return (
    <HubPageTemplate
      page={data.pages.projects}
      directory={data.directory}
    />
  );
}
