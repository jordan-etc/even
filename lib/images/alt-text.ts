export type AltInput =
  | { decorative: true }
  | { decorative?: false; description: string }
  | { decorative?: false; productName: string; variant?: string; color?: string; angle?: string };

/** Composes alt text from facts the caller knows about the image. Never adds keywords. */
export function buildAltText(input: AltInput): string {
  if (input.decorative) return "";
  const parts =
    "description" in input
      ? [input.description]
      : [input.productName, input.variant, input.color, input.angle ? `${input.angle} view` : undefined];
  const unique = [...new Set(parts.map((p) => p?.replace(/\s+/g, " ").trim()).filter(Boolean))];
  if (unique.length === 0) throw new Error("Informative images require a description");
  return unique.join(", ");
}
