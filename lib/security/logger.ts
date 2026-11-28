const SENSITIVE = /pass(word)?|secret|token|authorization|cookie|api[-_]?key|card|cvv|email|phone|address/i;

export function redact(value: unknown, depth = 0): unknown {
  if (depth > 5) return "[truncated]";
  if (value instanceof Error) return { name: value.name, message: value.message };
  if (Array.isArray(value)) return value.map((v) => redact(v, depth + 1));
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, SENSITIVE.test(k) ? "[redacted]" : redact(v, depth + 1)]),
    );
  }
  return value;
}

export function logError(message: string, context: Record<string, unknown> = {}): void {
  console.error(JSON.stringify({ level: "error", message, context: redact(context) }));
}
