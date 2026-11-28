import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { buildAltText } from "@/lib/images/alt-text";
import { processImage } from "@/lib/images/process-image";

const create = (width: number, height: number) =>
  sharp({ create: { width, height, channels: 3, background: { r: 128, g: 64, b: 32 } } });
const jpeg = (width: number, height: number) => create(width, height).jpeg().toBuffer();
const options = { name: "Fixture Image!", declaredMime: "image/jpeg" };

describe("processImage", () => {
  it("creates WebP and AVIF images and thumbnails within limits", async () => {
    const variants = await processImage(await jpeg(2400, 1200), options);
    expect(variants.map((v) => [v.mime, v.width, v.height])).toEqual([
      ["image/webp", 2000, 1000], ["image/avif", 2000, 1000],
      ["image/webp", 400, 200], ["image/avif", 400, 200],
    ]);
    expect((await sharp(variants[0]!.data).metadata()).format).toBe("webp");
    expect((await sharp(variants[1]!.data).metadata()).compression).toBe("av1");
  });

  it("does not upscale", async () => {
    const [first] = await processImage(await jpeg(100, 50), options);
    expect([first?.width, first?.height]).toEqual([100, 50]);
  });

  it("strips EXIF and GPS data and applies orientation", async () => {
    const input = await create(120, 60)
      .jpeg()
      .withExif({ IFD0: { Copyright: "fixture" }, IFD3: { GPSLatitudeRef: "N" } })
      .withMetadata({ orientation: 6 })
      .toBuffer();
    expect((await sharp(input).metadata()).exif).toBeDefined();
    const variants = await processImage(input, options);
    for (const variant of variants) {
      const meta = await sharp(variant.data).metadata();
      expect(meta.exif).toBeUndefined();
      expect(meta.orientation).toBeUndefined();
    }
    expect([variants[0]?.width, variants[0]?.height]).toEqual([60, 120]);
  });

  it("generates safe, collision-resistant filenames", async () => {
    const input = await jpeg(20, 20);
    const [a] = await processImage(input, { ...options, name: "../../Evil Name" });
    const [b] = await processImage(input, { ...options, name: "../../Evil Name" });
    expect(a?.filename).toMatch(/^evil-name-[0-9a-f]{8}-[0-9a-f]{8}\.webp$/);
    expect(a?.filename).not.toBe(b?.filename);
  });

  it("honours compression quality", async () => {
    const noise = await sharp({
      create: { width: 200, height: 200, channels: 3, background: "black", noise: { type: "gaussian", mean: 128, sigma: 40 } },
    }).jpeg().toBuffer();
    const size = async (webp: number) => (await processImage(noise, { ...options, quality: { webp } }))[0]!.data.length;
    expect(await size(20)).toBeLessThan(await size(95));
  });

  it.each([
    ["unsupported_type", { declaredMime: "image/gif" }],
    ["type_mismatch", { declaredMime: "image/png" }],
    ["too_large", { maxBytes: 10 }],
    ["too_many_pixels", { maxPixels: 100 }],
  ])("rejects %s", async (code, override) => {
    await expect(processImage(await jpeg(50, 50), { ...options, ...override })).rejects.toMatchObject({ code });
  });

  it("rejects malformed files", async () => {
    const broken = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff]), Buffer.from("not an image")]);
    await expect(processImage(broken, options)).rejects.toMatchObject({ code: "malformed" });
    const truncated = (await jpeg(500, 500)).subarray(0, 300);
    await expect(processImage(truncated, options)).rejects.toMatchObject({ code: "malformed" });
  });
});

describe("buildAltText", () => {
  it("is empty for decorative images", () => expect(buildAltText({ decorative: true })).toBe(""));
  it("uses only the supplied facts", () => {
    expect(buildAltText({ productName: "Fixture", color: "blue", angle: "side" })).toBe("Fixture, blue, side view");
    expect(buildAltText({ description: "  A  fixture " })).toBe("A fixture");
  });
  it("requires a description for informative images", () => {
    expect(() => buildAltText({ description: " " })).toThrow();
  });
});
