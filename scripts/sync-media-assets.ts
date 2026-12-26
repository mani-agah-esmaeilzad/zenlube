import { promises as fs } from "node:fs";
import path from "node:path";
import prisma from "@/lib/prisma";

const root = path.join(process.cwd(), "public");
const optimizedRoot = path.join(root, "media-optimized");
const extensions = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"]);

async function walk(dir: string): Promise<string[]> {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory() && entry.name !== "media-optimized") files.push(...await walk(full));
    else if (entry.isFile() && extensions.has(path.extname(entry.name).toLowerCase())) files.push(full);
  }
  return files;
}

async function main() {
  const sharpModule = await import("sharp");
  const sharp = sharpModule.default;
  const files = await walk(root);
  await fs.mkdir(optimizedRoot, { recursive: true });
  let optimized = 0;
  let skipped = 0;
  let originalBytes = 0;
  let optimizedBytes = 0;

  for (const file of files) {
    const relative = `/${path.relative(root, file).split(path.sep).join("/")}`;
    const stat = await fs.stat(file);
    originalBytes += stat.size;
    const relativeBase = path.relative(root, file).replace(/\.[^.]+$/, "");
    const outputBase = path.join(optimizedRoot, relativeBase);
    const primaryPath = `${outputBase}.webp`;
    await fs.mkdir(path.dirname(primaryPath), { recursive: true });
    try {
      const source = sharp(file, { failOn: "none" });
      const metadata = await source.metadata();
      const quality = 82;
      await source.webp({ quality, alphaQuality: quality }).toFile(primaryPath);
      const variants: Record<string, string> = { webp: `/${path.relative(root, primaryPath).split(path.sep).join("/")}` };
      for (const width of [320, 640, 1024, 1600]) {
        if (!metadata.width || metadata.width <= width) continue;
        const variantPath = `${outputBase}-${width}.webp`;
        await sharp(file, { failOn: "none" }).resize({ width, withoutEnlargement: true }).webp({ quality }).toFile(variantPath);
        variants[String(width)] = `/${path.relative(root, variantPath).split(path.sep).join("/")}`;
      }
      const optimizedStat = await fs.stat(primaryPath);
      optimizedBytes += optimizedStat.size;
      await prisma.mediaAsset.upsert({
        where: { url: relative },
        update: { originalUrl: relative, width: metadata.width ?? null, height: metadata.height ?? null, optimizationStatus: "READY", optimizationQuality: quality, variants, sizeBytes: optimizedStat.size },
        create: { url: relative, originalUrl: relative, fileName: path.basename(file), mimeType: `image/${path.extname(file).slice(1)}`, sizeBytes: optimizedStat.size, width: metadata.width ?? null, height: metadata.height ?? null, optimizationStatus: "READY", optimizationQuality: quality, variants },
      });
      optimized += 1;
    } catch {
      skipped += 1;
      await prisma.mediaAsset.upsert({ where: { url: relative }, update: { optimizationStatus: "NOT_APPLICABLE", originalUrl: relative, sizeBytes: stat.size }, create: { url: relative, originalUrl: relative, fileName: path.basename(file), mimeType: `image/${path.extname(file).slice(1)}`, sizeBytes: stat.size, optimizationStatus: "NOT_APPLICABLE" } });
    }
  }
  console.log(JSON.stringify({ total: files.length, optimized, skipped, originalBytes, optimizedBytes }));
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
