import { serializeJsonLd } from "@/lib/schema/serialize";
import type { JsonLdNode } from "@/lib/schema/types";
import { validateJsonLd } from "@/lib/schema/validate";

export function JsonLd({ nodes }: { nodes: readonly JsonLdNode[] }) {
  const errors = validateJsonLd(nodes);
  if (errors.length > 0) throw new Error(`Invalid JSON-LD:\n- ${errors.join("\n- ")}`);
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(nodes) }} />;
}
