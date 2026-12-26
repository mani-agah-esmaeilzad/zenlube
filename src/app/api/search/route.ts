import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { normalizeSearchText } from "@/lib/phase3";
export async function GET(request: Request) {
  const url = new URL(request.url); const raw = url.searchParams.get("q") || ""; const q = normalizeSearchText(raw); if (q.length < 2) return NextResponse.json({ query: q, products: [], brands: [], cars: [] });
  const [products, brands, cars] = await Promise.all([
    prisma.product.findMany({ where: { stock: { gt: 0 }, OR: [{ name: { contains: raw, mode: "insensitive" } }, { sku: { contains: raw, mode: "insensitive" } }, { viscosity: { contains: q, mode: "insensitive" } }, { tags: { has: raw } }] }, orderBy: [{ isBestseller: "desc" }, { reviewCount: "desc" }], take: 20, select: { name: true, slug: true, imageUrl: true, price: true } }),
    prisma.brand.findMany({ where: { OR: [{ name: { contains: raw, mode: "insensitive" } }, { slug: { contains: q, mode: "insensitive" } }] }, take: 8, select: { name: true, slug: true } }),
    prisma.car.findMany({ where: { isActive: true, OR: [{ manufacturer: { contains: raw, mode: "insensitive" } }, { model: { contains: raw, mode: "insensitive" } }] }, take: 8, select: { manufacturer: true, model: true, slug: true } }),
  ]);
  return NextResponse.json({ query: q, products, brands, cars });
}
