import { createHash, randomBytes } from "node:crypto";
import sharp from "sharp";
import { slugify } from "../utilities/url";

export type ImageMime = "image/jpeg" | "image/png" | "image/webp" | "image/avif";

export interface ProcessImageOptions {
  /** Human-readable name used for the output filename. */
  name: string;
  declaredMime: string;
  maxBytes?: number;
  maxPixels?: number;
  maxDimension?: number;
  thumbnailSize?: number;
  quality?: { webp?: number; avif?: number };
}

export interface ImageVariant {
  filename: string; mime: "image/webp" | "image/avif"; data: Buffer; width: number; height: number;
}

export type ImageErrorCode = "unsupported_type" | "type_mismatch" | "too_large" | "too_many_pixels" | "malformed";

export class ImageProcessingError extends Error {
  constructor(readonly code: ImageErrorCode, message: string) {
    super(message);
    this.name = "ImageProcessingError";
  }
}

const SUPPORTED: readonly string[] = ["image/jpeg", "image/png", "image/webp", "image/avif"];

export function detectMime(data: Buffer): ImageMime | null {
  if (data.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return "image/jpeg";
  if (data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  const ascii = (start: number, end: number) => data.subarray(start, end).toString("latin1");
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "image/webp";
  if (ascii(4, 8) === "ftyp" && ["avif", "avis"].includes(ascii(8, 12))) return "image/avif";
  return null;
}

/** Validates untrusted image bytes and returns re-encoded variants. Animation is not preserved. */
export async function processImage(input: Buffer, options: ProcessImageOptions): Promise<ImageVariant[]> {
  const {
    name, declaredMime, maxBytes = 10 * 1024 * 1024, maxPixels = 40_000_000,
    maxDimension = 2000, thumbnailSize = 400, quality = {},
  } = options;

  if (!SUPPORTED.includes(declaredMime)) {
    throw new ImageProcessingError("unsupported_type", `Unsupported type: ${declaredMime}`);
  }
  if (input.length > maxBytes) throw new ImageProcessingError("too_large", "File exceeds the size limit");
  if (detectMime(input) !== declaredMime) {
    throw new ImageProcessingError("type_mismatch", "File signature does not match the declared type");
  }

  const open = () => sharp(input, { limitInputPixels: maxPixels, failOn: "warning" });
  const id = `${createHash("sha256").update(input).digest("hex").slice(0, 8)}-${randomBytes(4).toString("hex")}`;
  const base = slugify(name).slice(0, 60) || "image";

  const encode = async (size: number, suffix: string, format: "webp" | "avif"): Promise<ImageVariant> => {
    // sharp drops EXIF/GPS metadata by default and converts embedded profiles to sRGB.
    const pipeline = open()
      .autoOrient()
      .resize({ width: size, height: size, fit: "inside", withoutEnlargement: true })
      .toColourspace("srgb");
    const encoder =
      format === "webp"
        ? pipeline.webp({ quality: quality.webp ?? 80 })
        : pipeline.avif({ quality: quality.avif ?? 55 });
    const { data, info } = await encoder.toBuffer({ resolveWithObject: true });
    return { filename: `${base}-${id}${suffix}.${format}`, mime: `image/${format}`, data, width: info.width, height: info.height };
  };

  try {
    await open().metadata(); // Rejects oversized or unreadable headers before encoding.
    const variants: ImageVariant[] = [];
    for (const [size, suffix] of [[maxDimension, ""], [thumbnailSize, "-thumb"]] as const) {
      variants.push(await encode(size, suffix, "webp"), await encode(size, suffix, "avif"));
    }
    return variants;
  } catch (error) {
    const tooMany = error instanceof Error && /pixel limit/i.test(error.message);
    throw new ImageProcessingError(
      tooMany ? "too_many_pixels" : "malformed",
      tooMany ? "Decoded image exceeds the pixel limit" : "Image could not be decoded",
    );
  }
}
