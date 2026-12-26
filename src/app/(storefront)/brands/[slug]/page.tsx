import Link from "next/link";
import { notFound } from "next/navigation";

import { BlogCard } from "@/components/blog/blog-card";
import { ProductCard } from "@/components/product/product-card";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { StorefrontPageIntro } from "@/components/ui/storefront-page-intro";
import { ManagedPageSections } from "@/components/content/managed-page-sections";
import { buildBrandPageStructuredData, getBrandSeoContent } from "@/lib/brand-seo";
import { getAllProductsWithFilters, getBrandLandingBySlug } from "@/lib/data";
import { getRelatedBrandArticles } from "@/lib/data/brand-articles";
import { getPaginationParams } from "@/lib/pagination";
import { buildPageMetadata } from "@/lib/seo";
import { applyManagedPageMetadata } from "@/lib/managed-page";
import { getSchemaPageConfig } from "@/lib/schema-config";
import { StructuredData } from "@/components/seo/structured-data";
import { buildFaqStructuredData } from "@/lib/seo";
import { getRelatedContent } from "@/lib/phase3";
import { RelatedContentBlock } from "@/components/content/related-content-block";

type BrandPageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateMetadata({ params, searchParams }: BrandPageProps) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const brandLanding = await getBrandLandingBySlug(slug);
  if (!brandLanding) {
    return buildPageMetadata({
      pathname: `/brands/${encodeURIComponent(slug)}`,
      title: "برند پیدا نشد | اویل‌بار",
      description: "این برند در فروشگاه اویل‌بار پیدا نشد.",
      noindex: true,
    });
  }
  const { page } = getPaginationParams(query, { defaultPageSize: 12, maxPageSize: 12 });
  const seo = getBrandSeoContent(brandLanding.brand.slug, brandLanding.brand.name);

  const metadata = buildPageMetadata({
    pathname: page > 1 ? `/brands/${encodeURIComponent(slug)}?page=${page}` : `/brands/${encodeURIComponent(slug)}`,
    title: page > 1
      ? `خرید محصولات ${brandLanding.brand.name} | صفحه ${page.toLocaleString("fa-IR")} | اویل‌بار`
      : `خرید محصولات ${brandLanding.brand.name} اصل | قیمت و موجودی | اویل‌بار`,
    description: seo.intro,
    imageUrl: brandLanding.brand.imageUrl,
    noindex: page > 1,
  });
  return applyManagedPageMetadata(`/brands/${encodeURIComponent(slug)}`, brandLanding.brand.noIndex ? { ...metadata, robots: { index: false, follow: true } } : metadata);
}

export default async function BrandPage({ params, searchParams }: BrandPageProps) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const { page } = getPaginationParams(query, { defaultPageSize: 12, maxPageSize: 12 });
  const brandLandingPromise = getBrandLandingBySlug(slug);
  const productsPromise = getAllProductsWithFilters({ brand: slug, page, pageSize: 12, sort: "latest" });
  const brandLanding = await brandLandingPromise;

  if (!brandLanding) notFound();

  const [productsResult, relatedArticles, managedRelations] = await Promise.all([
    productsPromise,
    getRelatedBrandArticles(brandLanding.brand.slug, brandLanding.brand.name),
    getRelatedContent("BRAND", brandLanding.brand.id),
  ]);

  const { brand, categorySummaries, availableCount, unavailableCount } = brandLanding;
  const seo = getBrandSeoContent(brand.slug, brand.name);
  const brandIntro = brand.description ?? seo.intro;
  const schemaConfig = await getSchemaPageConfig("BRAND", `/brands/${brand.slug}`);
  const { items, pageInfo } = productsResult;
  const structuredData = buildBrandPageStructuredData({
    brandName: brand.name,
    brandSlug: brand.slug,
    description: brandIntro,
    productCount: pageInfo.total,
  });
  const configuredFaq = Array.isArray(brand.faqItems)
    ? brand.faqItems.flatMap((item) => {
        if (!item || typeof item !== "object") return [];
        const faq = item as { question?: unknown; answer?: unknown };
        return typeof faq.question === "string" && typeof faq.answer === "string" && faq.question.trim() && faq.answer.trim()
          ? [{ question: faq.question.trim(), answer: faq.answer.trim() }]
          : [];
      })
    : [];
  const faqItems = configuredFaq.length ? configuredFaq : seo.faq;

  return (
    <div className="container-zen space-y-7 py-5 sm:py-6 md:py-8">
      {schemaConfig.enabled ? <StructuredData data={structuredData} /> : null}
      {schemaConfig.enabled && faqItems.length ? <StructuredData data={buildFaqStructuredData(faqItems)} /> : null}
      {schemaConfig.enabled && schemaConfig.customJson ? <StructuredData data={JSON.parse(schemaConfig.customJson)} /> : null}
      <Breadcrumb items={[{ href: "/", label: "خانه" }, { href: "/brands", label: "برندها" }, { label: brand.name }]} />

      <StorefrontPageIntro
        compact
        actions={(
          <Link className="inline-flex min-h-11 items-center px-1 text-sm font-extrabold text-primary-accent-strong transition hover:text-[#B45309] md:min-h-10" href={`/products?brand=${brand.slug}`}>
            مشاهده در فروشگاه
          </Link>
        )}
        description={brandIntro}
        meta={`${pageInfo.total.toLocaleString("fa-IR")} محصول · ${availableCount.toLocaleString("fa-IR")} موجود`}
        title={`محصولات ${brand.name}`}
        tone="plain"
      />

      <section className="grid gap-4 border-y border-border py-4 md:grid-cols-3">
        <Metric label="محصولات این برند" value={pageInfo.total.toLocaleString("fa-IR")} />
        <Metric label="موجود برای خرید" value={availableCount.toLocaleString("fa-IR")} />
        <Metric label="ناموجود یا در انتظار قیمت" value={unavailableCount.toLocaleString("fa-IR")} />
      </section>

      {seo.searchLinks.length ? (
        <section>
          <h2 className="text-base font-extrabold text-text-strong">جستجوهای پرکاربرد {brand.name}</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {seo.searchLinks.map((item) => (
              <Link key={item.href} className="inline-flex min-h-10 items-center rounded-full border border-border px-4 text-xs font-extrabold text-text transition hover:border-primary-accent-strong hover:text-primary-accent-strong" href={item.href}>
                {item.label}
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {categorySummaries.length ? (
        <section>
          <div className="mb-3 flex items-baseline justify-between gap-3">
            <h2 className="text-base font-extrabold text-text-strong">دسته‌های فعال {brand.name}</h2>
            <span className="text-xs font-bold text-text-muted">{categorySummaries.length.toLocaleString("fa-IR")} دسته</span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {categorySummaries.map((category) => (
              <Link key={category.slug} className="min-h-20 border-r-2 border-border bg-white px-4 py-3 transition hover:border-primary-accent-strong hover:bg-surface-tint" href={`/products?brand=${brand.slug}&category=${category.slug}`}>
                <span className="block text-sm font-extrabold text-text-strong">{category.name}</span>
                <span className="mt-1 block text-xs text-text-muted">{category.count.toLocaleString("fa-IR")} محصول</span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <section>
        <div className="mb-4 flex items-baseline justify-between gap-3">
          <h2 className="text-lg font-extrabold text-text-strong">محصولات {brand.name}</h2>
          <Link className="inline-flex min-h-10 items-center text-xs font-extrabold text-primary-accent-strong" href={`/products?brand=${brand.slug}`}>
            فیلتر پیشرفته محصولات
          </Link>
        </div>
        {items.length ? (
          <div className="grid grid-cols-1 gap-x-4 gap-y-6 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {items.map((product, index) => (
              <ProductCard key={product.id} priority={index === 0} product={product} />
            ))}
          </div>
        ) : (
          <EmptyState compact title={`فعلاً محصولی برای ${brand.name} ثبت نشده است`} />
        )}
        <Pagination pageInfo={pageInfo} pathname={`/brands/${brand.slug}`} searchParams={query} />
      </section>

      {brand.topContent ? <section className="rounded-2xl border border-border bg-surface p-5 text-sm leading-8 text-text-muted" dangerouslySetInnerHTML={{ __html: brand.topContent }} /> : null}
      {brand.manufacturerInfo || brand.countryOfOrigin || brand.website ? <section className="grid gap-3 border-y border-border py-5 text-sm text-text-muted md:grid-cols-3"><div><b className="block text-text-strong">کشور سازنده</b>{brand.countryOfOrigin ?? "ثبت نشده"}</div><div><b className="block text-text-strong">اطلاعات سازنده</b>{brand.manufacturerInfo ?? "ثبت نشده"}</div>{brand.website ? <a className="text-primary-accent-strong underline" href={brand.website} rel="nofollow noopener" target="_blank">وب‌سایت برند</a> : null}</section> : null}
      {brand.bottomContent ? <section className="rounded-2xl border border-border bg-surface p-5 text-sm leading-8 text-text-muted" dangerouslySetInnerHTML={{ __html: brand.bottomContent }} /> : null}

      {brand.videoUrl || brand.audioUrl || (Array.isArray(brand.faqItems) && brand.faqItems.length) ? (
        <section className="space-y-4 border-t border-border pt-6">
          {brand.videoUrl ? <div className="rounded-2xl border border-border bg-white p-5"><h2 className="text-lg font-extrabold text-text-strong">{brand.videoTitle || `ویدیوی معرفی ${brand.name}`}</h2>{brand.videoDescription ? <p className="mt-2 text-sm leading-7 text-text-muted">{brand.videoDescription}</p> : null}<a className="mt-3 inline-flex min-h-11 items-center rounded-lg bg-primary px-4 text-sm font-bold text-white" href={brand.videoUrl} rel="nofollow noopener" target="_blank">مشاهده ویدیو</a></div> : null}
          {brand.audioUrl ? <div className="rounded-2xl border border-border bg-white p-5"><h2 className="text-lg font-extrabold text-text-strong">{brand.audioTitle || `راهنمای صوتی ${brand.name}`}</h2><audio className="mt-3 w-full" controls src={brand.audioUrl} />{brand.audioTranscript ? <details className="mt-3 text-sm text-text-muted"><summary className="cursor-pointer font-bold">متن پیاده‌سازی‌شده</summary><p className="mt-2 leading-7">{brand.audioTranscript}</p></details> : null}</div> : null}
          {faqItems.length ? <div><h2 className="mb-3 text-lg font-extrabold text-text-strong">سوالات متداول {brand.name}</h2><div className="space-y-2">{faqItems.map((faq, index) => <details className="rounded-xl border border-border bg-white p-4" key={`${faq.question}-${index}`}><summary className="cursor-pointer font-bold">{faq.question}</summary><p className="mt-2 text-sm leading-7 text-text-muted">{faq.answer}</p></details>)}</div></div> : null}
        </section>
      ) : null}

      <section className="grid gap-6 border-t border-border pt-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-4">
          <h2 className="text-lg font-extrabold text-text-strong">راهنمای خرید محصولات {brand.name}</h2>
          {seo.body.map((paragraph) => (
            <p key={paragraph} className="text-sm leading-8 text-text-muted">{paragraph}</p>
          ))}
        </div>
      </section>

      {seo.editorialLinks?.length ? (
        <section aria-labelledby="brand-editorial-guides" className="border-t border-border pt-6">
          <h2 className="text-lg font-extrabold text-text-strong" id="brand-editorial-guides">راهنماهای تخصصی مرتبط</h2>
          <div className="mt-2 grid gap-x-6 md:grid-cols-2">
            {seo.editorialLinks.map((guide) => (
              <Link key={guide.href} className="border-b border-border py-3 text-sm font-bold text-primary-accent-strong hover:underline" href={guide.href}>
                {guide.label}
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {relatedArticles.length ? (
        <section className="border-t border-border pt-6">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-text-strong">راهنماهای مرتبط با {brand.name}</h2>
              <p className="mt-1 text-xs leading-6 text-text-muted">مقایسه‌ها و نکات فنی مجله اویل‌بار برای انتخاب آگاهانه‌تر</p>
            </div>
            <Link className="inline-flex min-h-10 items-center text-xs font-extrabold text-primary-accent-strong" href="/blog">
              مشاهده مجله اویل‌بار
            </Link>
          </div>
          <div className="grid gap-x-5 gap-y-6 md:grid-cols-2 xl:grid-cols-3">
            {relatedArticles.map((article) => (
              <BlogCard key={article.id} post={article} />
            ))}
          </div>
        </section>
      ) : null}
      <RelatedContentBlock items={managedRelations} title={`محتوای مرتبط با برند ${brand.name}`} />
      <ManagedPageSections pageKey={`/brands/${brand.slug}`} />
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-2xl font-black text-text-strong">{value}</p>
      <p className="mt-1 text-xs font-bold text-text-muted">{label}</p>
    </div>
  );
}
