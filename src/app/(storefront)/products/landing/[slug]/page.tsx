import { notFound } from "next/navigation";
import { ProductCard } from "@/components/product/product-card";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { EmptyState } from "@/components/ui/empty-state";
import { getAllProductsWithFilters } from "@/lib/data";
import prisma from "@/lib/prisma";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const revalidate = 0;

function paramsToFilters(value: unknown) {
  if (!value || typeof value !== "object") return {};
  const record = value as Record<string, unknown>;
  const asList = (key: string) => {
    const raw = record[key];
    return (Array.isArray(raw) ? raw : raw ? [raw] : []).filter((item): item is string => typeof item === "string" && Boolean(item.trim()));
  };
  const minPrice = typeof record.minPrice === "number" ? record.minPrice : undefined;
  const maxPrice = typeof record.maxPrice === "number" ? record.maxPrice : undefined;
  return { category: asList("category"), brand: asList("brand"), viscosity: asList("viscosity"), oilType: asList("oilType"), inStock: record.inStock === true, minPrice, maxPrice };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const landing = await prisma.productFilterLanding.findUnique({ where: { slug } });
  if (!landing || !landing.isPublished) return buildPageMetadata({ pathname: `/products/landing/${slug}`, title: "صفحه پیدا نشد | اویل‌بار", description: "صفحه فیلتر مورد نظر پیدا نشد.", noindex: true });
  return buildPageMetadata({ pathname: `/products/landing/${slug}`, title: landing.title, description: landing.description ?? landing.title, noindex: landing.noIndex });
}

export default async function ProductFilterLandingPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const landing = await prisma.productFilterLanding.findUnique({ where: { slug }, include: { category: true } });
  if (!landing || !landing.isPublished) notFound();
  const filters = paramsToFilters(landing.params);
  const result = await getAllProductsWithFilters({ ...filters, page: 1, pageSize: 48, sort: "latest" });
  return <div className="container-zen space-y-6 py-6" dir="rtl">
    <Breadcrumb items={[{ href: "/", label: "خانه" }, { href: "/products", label: "فروشگاه" }, { label: landing.title }]} />
    <header className="border-b border-border pb-5"><h1 className="text-2xl font-black text-text-strong">{landing.title}</h1>{landing.description ? <p className="mt-2 max-w-3xl text-sm leading-8 text-text-muted">{landing.description}</p> : null}</header>
    {result.items.length ? <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">{result.items.map((product) => <ProductCard key={product.id} product={product} />)}</div> : <EmptyState title="محصولی با این ترکیب فیلتر پیدا نشد" description="فیلترهای صفحه را از پنل مدیریت بررسی کنید." />}
  </div>;
}
