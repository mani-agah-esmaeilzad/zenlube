import { notFound } from "next/navigation";
import Image from "next/image";
import prisma from "@/lib/prisma";
import { getAllProductsWithFilters } from "@/lib/data";
import { getPaginationParams } from "@/lib/pagination";
import { buildPageMetadata, SITE_URL, serializeStructuredData } from "@/lib/seo";
import { sanitizeManagedHtml } from "@/lib/managed-page";
import { ProductCard } from "@/components/product/product-card";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Pagination } from "@/components/ui/pagination";
import { StorefrontPageIntro } from "@/components/ui/storefront-page-intro";
import { ManagedPageSections } from "@/components/content/managed-page-sections";
import { getSchemaPageConfig } from "@/lib/schema-config";

type CategoryPageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateMetadata({ params }: CategoryPageProps) {
  const { slug } = await params;
  const category = await prisma.category.findUnique({ where: { slug }, select: { name: true, description: true, imageUrl: true, seoTitle: true, seoDescription: true, canonicalUrl: true, noIndex: true } });
  if (!category) return {};
  const metadata = buildPageMetadata({ title: category.seoTitle || `خرید ${category.name} | اویل‌بار`, description: category.seoDescription || category.description || `مشاهده محصولات دسته ${category.name} در اویل‌بار.`, pathname: `/categories/${slug}`, imageUrl: category.imageUrl, noindex: category.noIndex });
  return category.canonicalUrl ? { ...metadata, alternates: { canonical: category.canonicalUrl } } : metadata;
}

export default async function CategoryLandingPage({ params, searchParams }: CategoryPageProps) {
  const { slug } = await params;
  const query = await searchParams;
  const category = await prisma.category.findUnique({ where: { slug }, select: { id: true, name: true, slug: true, description: true, h1: true, topContent: true, bottomContent: true, imageUrl: true, imageAlt: true, noIndex: true, visibilityMode: true } });
  if (!category || category.visibilityMode === "HIDDEN") notFound();
  const { page } = getPaginationParams(query, { defaultPageSize: 12, maxPageSize: 12 });
  const result = await getAllProductsWithFilters({ category: slug, page, sort: "latest" });
  const schemaConfig = await getSchemaPageConfig("CATEGORY", `/categories/${slug}`);
  const canonicalUrl = `${SITE_URL}/categories/${encodeURIComponent(slug)}`;
  const schema = { "@context": "https://schema.org", "@type": "CollectionPage", "@id": `${canonicalUrl}#collection`, url: canonicalUrl, name: category.h1 || category.name, description: category.description || undefined, mainEntity: { "@type": "ItemList", itemListElement: result.items.map((product, index) => ({ "@type": "ListItem", position: index + 1 + (page - 1) * 12, url: `${SITE_URL}/products/${encodeURIComponent(product.slug)}`, name: product.name })) } };
  return (
    <div className="container-zen py-5 sm:py-6 md:py-8">
      <Breadcrumb items={[{ href: "/", label: "خانه" }, { href: "/categories", label: "دسته‌بندی‌ها" }, { label: category.name }]} />
      {schemaConfig.enabled ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeStructuredData(schema) }} /> : null}
      {schemaConfig.enabled && schemaConfig.customJson ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeStructuredData(JSON.parse(schemaConfig.customJson)) }} /> : null}
      <ManagedPageSections pageKey={`/categories/${slug}`} position="top" />
      <StorefrontPageIntro compact title={category.h1 || category.name} description={category.description || undefined} meta={`${result.pageInfo.total.toLocaleString("fa-IR")} محصول`} tone="plain" className="mb-5 mt-3" />
      {category.imageUrl ? <Image src={category.imageUrl} alt={category.imageAlt || category.name} title={category.name} width={1200} height={320} className="mb-6 max-h-56 w-full rounded-2xl object-cover" /> : null}
      {category.topContent ? <article className="managed-rich-content mb-6 rounded-2xl border border-border bg-surface p-5" dangerouslySetInnerHTML={{ __html: sanitizeManagedHtml(category.topContent) }} /> : null}
      {result.items.length ? <div className="grid grid-cols-1 gap-x-4 gap-y-6 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">{result.items.map((product, index) => <ProductCard key={product.id} product={product} priority={index === 0} />)}</div> : <p className="rounded-2xl border border-border bg-surface p-8 text-center text-sm text-text-muted">محصولی در این دسته ثبت نشده است.</p>}
      <Pagination pathname={`/categories/${encodeURIComponent(slug)}`} pageInfo={result.pageInfo} searchParams={{}} />
      {category.bottomContent ? <article className="managed-rich-content mt-8 rounded-2xl border border-border bg-surface p-5" dangerouslySetInnerHTML={{ __html: sanitizeManagedHtml(category.bottomContent) }} /> : null}
      <ManagedPageSections pageKey={`/categories/${slug}`} position="bottom" />
    </div>
  );
}
