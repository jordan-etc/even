import { HomeSections } from "@/components/HomeSections";
import { JsonLd } from "@/components/JsonLd";
import { env } from "@/config/env";
import { siteConfig } from "@/config/site";
import { homePage } from "@/lib/pages";
import { webPageSchema } from "@/lib/schema/page";
import { organizationSchema, websiteSchema } from "@/lib/schema/site";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata(homePage);

// Production keeps the bare heading until the owner approves the design and publication.
// The draft design shows unpublished products, so production does not render it.
export default function HomePage() {
  return (
    <>
      <JsonLd nodes={[organizationSchema(), websiteSchema(), webPageSchema(homePage)]} />
      {env.isProduction ? <h1>{siteConfig.name}</h1> : <HomeSections />}
    </>
  );
}
