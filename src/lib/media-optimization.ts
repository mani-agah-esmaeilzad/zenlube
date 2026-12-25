import path from "node:path";
import { saveFile } from "@/lib/storage";

type OptimizedMedia = {
  primary: { url: string; key: string };
  original: { url: string; key: string };
  variants: Record<string, string>;
  width: number | null;
  height: number | null;
  sizeBytes: number;
};

export async function optimizeAndStoreImage(input: { buffer: Buffer; originalName: string; quality?: number }): Promise<OptimizedMedia> {
  const original = await saveFile({ buffer: input.buffer, contentType: "application/octet-stream", originalName: input.originalName });
  try {
    const sharpModule = await import("sharp");
    const sharp = sharpModule.default;
    const image = sharp(input.buffer, { failOn: "none" });
    const metadata = await image.metadata();
    const quality = Math.min(100, Math.max(40, input.quality ?? 82));
    const webp = await image.webp({ quality, alphaQuality: quality }).toBuffer();
    const primary = await saveFile({ buffer: webp, contentType: "image/webp", originalName: `${path.parse(input.originalName).name}.webp` });
    const variants: Record<string, string> = { original: original.url, webp: primary.url };
    for (const width of [320, 640, 1024, 1600]) {
      if (!metadata.width || metadata.width <= width) continue;
      const resized = await sharp(input.buffer, { failOn: "none" }).resize({ width, withoutEnlargement: true }).webp({ quality }).toBuffer();
      const saved = await saveFile({ buffer: resized, contentType: "image/webp", originalName: `${path.parse(input.originalName).name}-${width}.webp` });
      variants[String(width)] = saved.url;
    }
    return { primary, original, variants, width: metadata.width ?? null, height: metadata.height ?? null, sizeBytes: webp.length };
  } catch {
    return { primary: original, original, variants: { original: original.url }, width: null, height: null, sizeBytes: input.buffer.length };
  }
}
