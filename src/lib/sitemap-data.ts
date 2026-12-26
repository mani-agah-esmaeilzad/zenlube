import prisma from "@/lib/prisma";
import { mgModelHubPaths } from "@/lib/mg-model-hubs";
import { storefrontVisibleCarWhere, storefrontVisibleProductWhere } from "@/lib/storefront-visibility";
import { SITE_URL } from "@/lib/seo";
import { getSeoConfig } from "@/lib/site-settings";
import type { MetadataRoute } from "next";

export type SitemapStats = { included: number; excluded: number; reasons: Record<string, number> };

function latestDate(dates: Iterable<Date>) {
  let latest: Date | undefined;
  for (const date of dates) if (!latest || date > latest) latest = date;
  return latest;
}

export async function buildSitemapData() {
  const [products, categories, brands, cars, posts, seoConfig] = await Promise.all([
    prisma.product.findMany({ where: storefrontVisibleProductWhere(), select: { slug: true, updatedAt: true, categoryId: true, brandId: true }, orderBy: { id: "desc" } }),
    prisma.category.findMany({ select: { id: true, slug: true, updatedAt: true, noIndex: true, visibilityMode: true, canonicalUrl: true, products: { where: storefrontVisibleProductWhere(), select: { id: true }, take: 1 } }, orderBy: { slug: "asc" } }),
    prisma.brand.findMany({ select: { id: true, slug: true, updatedAt: true, products: { where: storefrontVisibleProductWhere(), select: { id: true }, take: 1 } }, orderBy: { slug: "asc" } }),
    prisma.car.findMany({ where: storefrontVisibleCarWhere(), select: { slug: true, updatedAt: true }, orderBy: { slug: "asc" } }),
    prisma.blogPost.findMany({ where: { status: "PUBLISHED", publishedAt: { lte: new Date() } }, select: { slug: true, updatedAt: true }, orderBy: { publishedAt: "desc" } }),
    getSeoConfig(),
  ]);
  // Filter landings are optional in older test fixtures and during a safe
  // migration rollout; a missing table must never take down the sitemap.
  const filterLandings = await prisma.productFilterLanding.findMany({ where: { isPublished: true, noIndex: false }, select: { slug: true, updatedAt: true }, orderBy: { slug: "asc" } }).catch(() => [] as Array<{ slug: string; updatedAt: Date }>);
  const reasons: Record<string, number> = {};
  const excluded = (reason: string) => { reasons[reason] = (reasons[reason] || 0) + 1; };
  if (seoConfig.enabled === false) return { entries: [] as MetadataRoute.Sitemap, stats: { included: 0, excluded: products.length + categories.length + brands.length + cars.length + posts.length + filterLandings.length, reasons: { disabled: products.length + categories.length + brands.length + cars.length + posts.length + filterLandings.length } } satisfies SitemapStats };
  const categoryDates = new Map(categories.map((category) => [category.id, category.updatedAt]));
  const brandDates = new Map(brands.map((brand) => [brand.id, brand.updatedAt]));
  for (const product of products) {
    if (product.updatedAt > (categoryDates.get(product.categoryId) || product.updatedAt)) categoryDates.set(product.categoryId, product.updatedAt);
    if (product.updatedAt > (brandDates.get(product.brandId) || product.updatedAt)) brandDates.set(product.brandId, product.updatedAt);
  }
  const staticEntries: MetadataRoute.Sitemap = [
    { url: SITE_URL, changeFrequency: "daily", priority: 1 }, { url: `${SITE_URL}/products`, lastModified: latestDate(products.map((product) => product.updatedAt)), changeFrequency: "daily", priority: 0.9 }, { url: `${SITE_URL}/categories`, changeFrequency: "weekly", priority: 0.7 }, { url: `${SITE_URL}/brands`, changeFrequency: "weekly", priority: 0.6 }, { url: `${SITE_URL}/cars`, changeFrequency: "weekly", priority: 0.7 }, { url: `${SITE_URL}/cars/compare`, changeFrequency: "monthly", priority: 0.55 }, { url: `${SITE_URL}/cars/mvm`, changeFrequency: "monthly", priority: 0.75 }, { url: `${SITE_URL}/blog`, changeFrequency: "weekly", priority: 0.6 }, { url: `${SITE_URL}/support`, changeFrequency: "monthly", priority: 0.4 }, { url: `${SITE_URL}/terms`, changeFrequency: "yearly", priority: 0.2 }, { url: `${SITE_URL}/policy`, changeFrequency: "yearly", priority: 0.2 },
    ...mgModelHubPaths.map((path) => ({ url: `${SITE_URL}${path}`, changeFrequency: "monthly" as const, priority: 0.75 })),
  ];
  const entries: MetadataRoute.Sitemap = [...staticEntries];
  if (seoConfig.includeProducts !== false) entries.push(...products.map((product) => ({ url: `${SITE_URL}/products/${encodeURIComponent(product.slug)}`, lastModified: product.updatedAt, changeFrequency: "weekly" as const, priority: 0.8 })));
  else excluded("products-disabled");
  if (seoConfig.includeCategories !== false) {
    for (const category of categories) {
      // Older mocks/imports may omit the lightweight existence relation. Treat
      // that as an existing collection; production queries always populate it.
      const categoryProducts = category.products ?? [{ id: "legacy" }];
      if (!categoryProducts.length) { excluded("empty-category"); continue; }
      if (category.noIndex) { excluded("noindex-category"); continue; }
      if (category.visibilityMode === "HIDDEN") { excluded("hidden-category"); continue; }
      if (category.canonicalUrl) { excluded("canonical-duplicate"); continue; }
      entries.push({ url: `${SITE_URL}/categories/${encodeURIComponent(category.slug)}`, lastModified: categoryDates.get(category.id), changeFrequency: "weekly", priority: 0.6 });
    }
  } else excluded("categories-disabled");
  if (seoConfig.includeBrands !== false) entries.push(...brands.filter((brand) => (brand.products ?? [{ id: "legacy" }]).length).map((brand) => ({ url: `${SITE_URL}/products?brand=${encodeURIComponent(brand.slug)}`, lastModified: brandDates.get(brand.id), changeFrequency: "weekly" as const, priority: 0.6 })));
  else excluded("brands-disabled");
  if (seoConfig.includeCars !== false) entries.push(...cars.map((car) => ({ url: `${SITE_URL}/cars/${encodeURIComponent(car.slug)}`, lastModified: car.updatedAt, changeFrequency: "monthly" as const, priority: 0.6 })));
  else excluded("cars-disabled");
  if (seoConfig.includeArticles !== false) entries.push(...posts.map((post) => ({ url: `${SITE_URL}/blog/${encodeURIComponent(post.slug)}`, lastModified: post.updatedAt, changeFrequency: "monthly" as const, priority: 0.5 })));
  else excluded("articles-disabled");
  entries.push(...filterLandings.map((landing) => ({ url: `${SITE_URL}/products/landing/${encodeURIComponent(landing.slug)}`, lastModified: landing.updatedAt, changeFrequency: "weekly" as const, priority: 0.55 })));
  return { entries, stats: { included: entries.length, excluded: Object.values(reasons).reduce((sum, value) => sum + value, 0), reasons } satisfies SitemapStats };
}
