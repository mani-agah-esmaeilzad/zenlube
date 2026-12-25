import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { storefrontVisibleCarWhere, storefrontVisibleProductWhere } from "@/lib/storefront-visibility";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");
  const slug = searchParams.get("slug")?.trim();
  if (!slug || !["product", "category", "brand", "article", "car", "author"].includes(type || "")) return NextResponse.json({ exists: false }, { status: 400 });
  let exists = false;
  if (type === "product") exists = Boolean(await prisma.product.findFirst({ where: storefrontVisibleProductWhere({ slug }), select: { id: true } }));
  if (type === "category") exists = Boolean(await prisma.category.findFirst({ where: { slug, visibilityMode: { not: "HIDDEN" } }, select: { id: true } }));
  if (type === "brand") exists = Boolean(await prisma.brand.findFirst({ where: { slug }, select: { id: true } }));
  if (type === "article") exists = Boolean(await prisma.blogPost.findFirst({ where: { slug, status: "PUBLISHED", publishedAt: { lte: new Date() } }, select: { id: true } }));
  if (type === "car") exists = Boolean(await prisma.car.findFirst({ where: storefrontVisibleCarWhere({ slug }), select: { id: true } }));
  if (type === "author") exists = Boolean(await prisma.author.findFirst({ where: { slug, isActive: true }, select: { id: true } }));
  if (!exists) {
    const setting = await prisma.siteSetting.findUnique({ where: { key: "error.404.config" }, select: { value: true } });
    let config: Record<string, unknown> = {};
    try { config = setting?.value ? JSON.parse(setting.value) as Record<string, unknown> : {}; } catch { /* use defaults */ }
    return NextResponse.json({ exists: false, config }, { status: 404, headers: { "cache-control": "private, no-store" } });
  }
  return NextResponse.json({ exists: true }, { headers: { "cache-control": "private, no-store" } });
}
