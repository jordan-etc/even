import { z } from "zod";

/** Control characters other than tab, line feed and carriage return. */
const CONTROL = /[^\P{Cc}\t\n\r]/gu;

/** Strips control characters and surrounding whitespace, then enforces a length limit. */
export const safeText = (max: number) =>
  z
    .string()
    .transform((v) => v.replace(CONTROL, "").trim())
    .pipe(z.string().min(1).max(max));

export const slug = z.string().max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

/** Accepts only same-site paths; use for any user-supplied redirect target. */
export const internalPath = z.string().max(2048).regex(/^\/(?![/\\])[^\\\s]*$/);
