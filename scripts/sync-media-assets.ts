import { promises as fs } from "node:fs";
import path from "node:path";
import prisma from "@/lib/prisma";

const root = path.join(process.cwd(), "public");
const extensions = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"]);

async function walk(dir: string): Promise<string[]> {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...await walk(full));
    else if (extensions.has(path.extname(entry.name).toLowerCase())) files.push(full);
  }
  return files;
}

async function main() {
  const files = await walk(root);
  let synced = 0;
  for (const file of files) {
    const relative = `/${path.relative(root, file).split(path.sep).join("/")}`;
    const stat = await fs.stat(file);
    await prisma.mediaAsset.upsert({
      where: { url: relative },
      update: { fileName: path.basename(file), sizeBytes: stat.size, optimizationStatus: path.extname(file) === ".webp" ? "READY" : "PENDING" },
      create: { url: relative, fileName: path.basename(file), mimeType: `image/${path.extname(file).slice(1)}`, sizeBytes: stat.size, optimizationStatus: path.extname(file) === ".webp" ? "READY" : "PENDING" },
    });
    synced += 1;
  }
  console.log(`Synced ${synced} media assets`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
