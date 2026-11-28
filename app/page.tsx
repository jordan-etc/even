import { JsonLd } from "@/components/JsonLd";
import { siteConfig } from "@/config/site";
import { homePage } from "@/lib/pages";
import { webPageSchema } from "@/lib/schema/page";
import { organizationSchema, websiteSchema } from "@/lib/schema/site";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata(homePage);

// Technical placeholder so the foundation has a route to verify. The owner designs the homepage.
export default function HomePage() {
  return (
    <>
      <JsonLd nodes={[organizationSchema(), websiteSchema(), webPageSchema(homePage)]} />
      <h1>{siteConfig.name}</h1>
    </>
  );
}
