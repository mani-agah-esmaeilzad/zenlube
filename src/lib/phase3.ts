import prisma from "@/lib/prisma";
import { Prisma } from "@/generated/prisma";

/** Normalize Persian/Arabic text before searching or matching. */
export function normalizeSearchText(value: string) {
  return value
    .toLocaleLowerCase("fa-IR")
    .replace(/[يى]/g, "ی")
    .replace(/[ك]/g, "ک")
    .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[\u200c\u200d]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function normalizeViscosity(value: string) {
  return normalizeSearchText(value).replace(/\s+/g, "").replace(/w/g, "w").replace(/(\d+)w(\d+)/, "$1w$2");
}

export function nextReminderDate(input: { intervalMonths?: number | null; preferredDate?: Date | null }, now = new Date()) {
  const months = Math.max(1, Math.min(24, input.intervalMonths ?? 6));
  const base = input.preferredDate ? new Date(input.preferredDate) : new Date(now);
  if (!input.preferredDate || base <= now) base.setMonth(base.getMonth() + months);
  return base;
}

export function validatePublicText(value: unknown, max = 5000) {
  return typeof value === "string" && value.trim().length > 0 && value.trim().length <= max;
}

export type PackageCandidate = { id: string; name: string; volumeLit: number; price: number; stock: number };
export type PackageCombination = { items: Array<PackageCandidate & { quantity: number }>; purchasedLiters: number; excessLiters: number; totalCost: number };
export function calculatePackageCombination(requiredLiters: number, candidates: PackageCandidate[], strategy: "lowest_cost" | "minimum_excess" = "minimum_excess"): PackageCombination | null {
  if (!Number.isFinite(requiredLiters) || requiredLiters <= 0) return null;
  const valid = candidates.filter((item) => item.volumeLit > 0 && item.price > 0 && item.stock > 0).slice(0, 8);
  let best: PackageCombination | null = null;
  const visit = (index: number, items: Array<PackageCandidate & { quantity: number }>, purchasedLiters: number, totalCost: number) => {
    if (purchasedLiters >= requiredLiters) {
      const current: PackageCombination = { items: items.filter((item) => item.quantity > 0), purchasedLiters, excessLiters: purchasedLiters - requiredLiters, totalCost };
      const better = !best || (strategy === "lowest_cost"
        ? current.totalCost < best.totalCost || current.totalCost === best.totalCost && current.excessLiters < best.excessLiters
        : current.excessLiters < best.excessLiters || current.excessLiters === best.excessLiters && current.totalCost < best.totalCost);
      if (better) best = current;
      return;
    }
    if (index >= valid.length || items.length > 8) return;
    const candidate = valid[index];
    const max = Math.min(candidate.stock, Math.ceil((requiredLiters - purchasedLiters) / candidate.volumeLit) + 2);
    for (let quantity = 0; quantity <= max; quantity += 1) {
      visit(index + 1, [...items, { ...candidate, quantity }], purchasedLiters + quantity * candidate.volumeLit, totalCost + quantity * candidate.price);
    }
  };
  visit(0, [], 0, 0);
  return best;
}

export async function getPublishedBranch(slug: string) {
  return prisma.branch.findFirst({ where: { slug, isPublished: true } });
}

export async function getWholesalePage() {
  return prisma.wholesalePage.findFirst({ where: { slug: "wholesale", isPublished: true } });
}

type RelatedSource = "PRODUCT" | "BLOG" | "CAR" | "BRAND" | "CATEGORY" | "PAGE";
export async function getRelatedContent(sourceType: RelatedSource, sourceId: string) {
  const rows = await prisma.contentRelation.findMany({
    where: { sourceType, sourceId, isVisible: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    take: 30,
  });
  const unique = new Set<string>();
  const result: Array<{ id: string; type: string; title: string; slug: string; description?: string | null }> = [];
  for (const row of rows) {
    if (row.targetId === sourceId || row.excludedIds.includes(row.targetId) || unique.has(`${row.targetType}:${row.targetId}`)) continue;
    unique.add(`${row.targetType}:${row.targetId}`);
    if (row.targetType === "PRODUCT") {
      const item = await prisma.product.findFirst({ where: { id: row.targetId, price: { gt: 0 } }, select: { id: true, name: true, slug: true, description: true } });
      if (item) result.push({ id: item.id, type: row.targetType, title: item.name, slug: `/products/${item.slug}`, description: row.description ?? item.description });
    } else if (row.targetType === "BLOG") {
      const item = await prisma.blogPost.findFirst({ where: { id: row.targetId, status: "PUBLISHED" }, select: { id: true, title: true, slug: true, excerpt: true } });
      if (item) result.push({ id: item.id, type: row.targetType, title: item.title, slug: `/blog/${item.slug}`, description: row.description ?? item.excerpt });
    } else if (row.targetType === "CAR") {
      const item = await prisma.car.findFirst({ where: { id: row.targetId, isActive: true }, select: { id: true, manufacturer: true, model: true, slug: true } });
      if (item) result.push({ id: item.id, type: row.targetType, title: `${item.manufacturer} ${item.model}`, slug: `/cars/${item.slug}`, description: row.description });
    } else if (row.targetType === "BRAND") {
      const item = await prisma.brand.findFirst({ where: { id: row.targetId }, select: { id: true, name: true, slug: true, description: true } });
      if (item) result.push({ id: item.id, type: row.targetType, title: item.name, slug: `/brands/${item.slug}`, description: row.description ?? item.description });
    } else if (row.targetType === "CATEGORY") {
      const item = await prisma.category.findFirst({ where: { id: row.targetId }, select: { id: true, name: true, slug: true, description: true } });
      if (item) result.push({ id: item.id, type: row.targetType, title: item.name, slug: `/categories/${item.slug}`, description: row.description ?? item.description });
    } else if (row.targetType === "PAGE") {
      const item = await prisma.managedPage.findFirst({ where: { id: row.targetId }, select: { id: true, title: true, slug: true, description: true, pageKey: true } });
      if (item) result.push({ id: item.id, type: row.targetType, title: item.title || item.pageKey, slug: item.slug || item.pageKey, description: row.description ?? item.description });
    }
    if (result.length >= (row.maxItems || 6)) break;
  }
  return result;
}

export async function getOilCalculatorResult(carId: string) {
  const car = await prisma.car.findFirst({ where: { id: carId, isActive: true, isVerified: true }, select: { id: true, manufacturer: true, model: true, trim: true, oilCapacityLit: true, viscosity: true, specification: true } });
  if (!car || !car.oilCapacityLit) return { car, products: [], message: "برای این خودرو هنوز ظرفیت روغن تأیید نشده است." };
  const products = await prisma.product.findMany({
    where: { stock: { gt: 0 }, price: { gt: 0 }, ...(car.viscosity ? { viscosity: { contains: car.viscosity, mode: "insensitive" } } : {}) },
    orderBy: [{ isFeatured: "desc" }, { updatedAt: "desc" }],
    take: 12,
    select: { id: true, name: true, slug: true, packagingSizeLit: true, imageUrl: true, price: true, stock: true },
  });
  return { car, products, message: null };
}

export function toJsonRecord(value: unknown): Prisma.InputJsonValue | undefined {
  return value && typeof value === "object" ? value as Prisma.InputJsonValue : undefined;
}
