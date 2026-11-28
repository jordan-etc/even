import type { JsonLdNode, JsonLdValue } from "./types";

/** Drops unset values so unconfigured information is never published. */
export function compact(input: Record<string, JsonLdValue | null>): JsonLdNode {
  const entries = Object.entries(input).filter(
    ([, v]) => v !== null && v !== undefined && v !== "" && !(Array.isArray(v) && v.length === 0),
  );
  return Object.fromEntries(entries) as JsonLdNode;
}
