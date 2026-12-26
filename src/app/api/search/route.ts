import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { normalizeSearchText, normalizeViscosity } from "@/lib/phase3";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const raw = url.searchParams.get("q") || "";
  const q = normalizeSearchText(raw);
  if (q.length < 2) return NextResponse.json({ query: q, redirect: null, products: [], brands: [], categories: [], cars: [], articles: [] });
  const synonym = await prisma.searchSynonym.findFirst({ where: { term: q, isActive: true }, select: { synonyms: true } });
  const terms = [q, ...(synonym?.synonyms || []).map(normalizeSearchText)].filter(Boolean).slice(0, 5);
  const productTerms = terms.flatMap((term) => [{ name: { contains: term, mode: "insensitive" as const } }, { sku: { contains: term, mode: "insensitive" as const } }, { viscosity: { contains: normalizeViscosity(term), mode: "insensitive" as const } }, { tags: { has: term } }]);
  const brandTerms = terms.flatMap((term) => [{ name: { contains: term, mode: "insensitive" as const } }, { slug: { contains: term, mode: "insensitive" as const } }]);
  const carTerms = terms.flatMap((term) => [{ manufacturer: { contains: term, mode: "insensitive" as const } }, { model: { contains: term, mode: "insensitive" as const } }, { generation: { contains: term, mode: "insensitive" as const } }, { engineCode: { contains: term, mode: "insensitive" as const } }]);
  const articleTerms = terms.flatMap((term) => [{ title: { contains: term, mode: "insensitive" as const } }, { excerpt: { contains: term, mode: "insensitive" as const } }, { tags: { has: term } }]);
  const [redirect, products, brands, categories, cars, articles] = await Promise.all([
    prisma.searchRedirect.findFirst({ where: { query: q, isActive: true }, select: { destination: true } }),
    prisma.product.findMany({ where: { OR: productTerms }, orderBy: [{ stock: "desc" }, { isBestseller: "desc" }, { reviewCount: "desc" }], take: 20, select: { id: true, name: true, slug: true, imageUrl: true, price: true, stock: true } }),
    prisma.brand.findMany({ where: { OR: brandTerms }, take: 8, select: { name: true, slug: true } }),
    prisma.category.findMany({ where: { OR: brandTerms }, take: 8, select: { name: true, slug: true } }),
    prisma.car.findMany({ where: { isActive: true, OR: carTerms }, take: 8, select: { manufacturer: true, model: true, slug: true, engineCode: true } }),
    prisma.blogPost.findMany({ where: { status: "PUBLISHED", OR: articleTerms }, take: 8, select: { title: true, slug: true, excerpt: true, coverImage: true } }),
  ]);
  if (q.length >= 3) void prisma.searchEvent.create({ data: { query: q, resultCount: products.length + brands.length + categories.length + cars.length + articles.length } }).catch(() => undefined);
  return NextResponse.json({ query: q, redirect: redirect?.destination || null, products, brands, categories, cars, articles });
}
