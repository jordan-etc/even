import type { JsonLdNode } from "./types";

/** HTML-significant characters plus the line and paragraph separators. */
const UNSAFE = /[<>&\p{Zl}\p{Zp}]/gu;

/** JSON that cannot break out of a <script> element. */
export function serializeJsonLd(nodes: readonly JsonLdNode[]): string {
  const document = { "@context": "https://schema.org", "@graph": nodes };
  return JSON.stringify(document).replace(
    UNSAFE,
    (c) => `\\${"u"}${c.charCodeAt(0).toString(16).padStart(4, "0")}`,
  );
}
