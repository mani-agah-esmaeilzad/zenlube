import Link from "next/link";
import { notFound } from "next/navigation";
import { CarNotebook } from "@/components/catalog/car-notebook";
import { QuestionForm } from "@/components/forms/question-form";
import { QuestionList } from "@/components/questions/question-list";
import { EngagementTracker } from "@/components/analytics/engagement-tracker";
import { ProductCard } from "@/components/product/product-card";
import { ManagedPageSections } from "@/components/content/managed-page-sections";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import {
  buildNotebookData,
  buildNotebookProductPanels,
} from "@/lib/car-notebook";
import { resolveCarOilCapacityLabel } from "@/lib/car-manual-overrides";
import { getCarBySlug, getRelatedBlogPostsForCar, getSiblingCars } from "@/lib/data";
import { resolveProductPricing } from "@/lib/pricing";
import { StructuredData } from "@/components/seo/structured-data";
import {
  buildBreadcrumbStructuredData,
  buildCarPageMetadata,
  buildCarPageStructuredData,
  buildFaqStructuredData,
  SITE_URL,
} from "@/lib/seo";
import { applyManagedPageMetadata } from "@/lib/managed-page";
import { getSchemaPageConfig } from "@/lib/schema-config";
import { sanitizeManagedHtml } from "@/lib/managed-page";
import { getRelatedContent } from "@/lib/phase3";
import { RelatedContentBlock } from "@/components/content/related-content-block";

type CarPageProps = {
  params: Promise<{ slug: string }>;
};

const MG360_VARIANT_SLUGS = new Set([
  "hyundai-63-mg-360-turbo-1-5t-at",
  "hyundai-64-mg-360-at",
  "hyundai-65-mg-360-mt",
]);

const MODEL_HUB_BY_VARIANT = new Map([
  ...Array.from(MG360_VARIANT_SLUGS, (slug) => [slug, { href: "/cars/mg-360", label: "ام جی 360" }] as const),
  ["hyundai-1109-mg-5-1-5l-cvt", { href: "/cars/mg-5", label: "ام جی 5" }],
  ["hyundai-66-mg6-1-8t", { href: "/cars/mg-6", label: "ام جی 6" }],
  ["hyundai-67-mg6-new", { href: "/cars/mg-6", label: "ام جی 6" }],
  ["hyundai-62-mg-gs", { href: "/cars/mg-gs", label: "ام جی GS" }],
  ["hyundai-68-mg-rx5", { href: "/cars/mg-rx5", label: "ام جی RX5" }],
  ["hyundai-1105-mg7", { href: "/cars/mg-7", label: "ام جی 7" }],
  ["hyundai-766-kmc-jac-j7-1-5t-6dct", { href: "/cars/kmc-j7", label: "کی ام سی J7" }],
  ["hyundai-44-kmc-k7-1-5t-6dct", { href: "/cars/kmc-k7", label: "کی ام سی K7" }],
  ["hyundai-1033-kmc-x5-1-5t-6dct", { href: "/cars/kmc-x5", label: "کی ام سی X5" }],
  ["hyundai-29-jac-kmc-t8-2-0t-6mt", { href: "/cars/kmc-t8", label: "کی ام سی T8" }],
  ["hyundai-999-kmc-t9-2-0t-gdi-8-at", { href: "/cars/kmc-t9", label: "کی ام سی T9" }],
]);

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateMetadata({ params }: CarPageProps) {
  const { slug } = await params;
  const car = await getCarBySlug(slug);

  if (!car) return { title: "خودرو یافت نشد", robots: { index: false, follow: true } };
  const metadata = buildCarPageMetadata(car);
  return applyManagedPageMetadata(`/cars/${encodeURIComponent(slug)}`, car.noIndex ? { ...metadata, robots: { index: false, follow: true } } : metadata);
}

export default async function CarDetailPage({ params }: CarPageProps) {
  const { slug } = await params;
  const car = await getCarBySlug(slug);
  if (!car) notFound();

  const recommendedProducts = car.productMappings.map((mapping) => mapping.product);
  const [siblings, relatedPosts, managedRelations] = await Promise.all([
    getSiblingCars(car.manufacturer, car.slug, 4),
    getRelatedBlogPostsForCar(car.manufacturer, car.model, 3),
    getRelatedContent("CAR", car.id),
  ]);
  const title = car.h1?.trim() || `${car.manufacturer} ${car.model}${car.generation ? ` ${car.generation}` : ""}`;
  const schemaConfig = await getSchemaPageConfig("VEHICLE", `/cars/${car.slug}`);
  const modelHub = MODEL_HUB_BY_VARIANT.get(car.slug);
  const years = car.yearFrom || car.yearTo ? `${car.yearFrom ?? "نامشخص"} تا ${car.yearTo ?? "نامشخص"}` : "نامشخص";
  const oilCapacity = resolveCarOilCapacityLabel(car);
  const productLookup = new Map(car.productMappings.map(({ product }) => [product.slug, product] as const));
  const dateFormatter = new Intl.DateTimeFormat("fa-IR", { year: "numeric", month: "2-digit", day: "2-digit" });
  const configuredFaq = Array.isArray(car.faqItems)
    ? car.faqItems.flatMap((item) => {
        if (!item || typeof item !== "object") return [];
        const faq = item as { question?: unknown; answer?: unknown };
        return typeof faq.question === "string" && typeof faq.answer === "string" && faq.question.trim() && faq.answer.trim()
          ? [{ question: faq.question.trim(), answer: faq.answer.trim() }]
          : [];
      })
    : [];

  const maintenanceTasks = (car.maintenanceTasks ?? []).map((task) => ({
    id: task.id,
    title: task.title,
    description: task.description,
    intervalKm: task.intervalKm ?? null,
    intervalMonths: task.intervalMonths ?? null,
    priority: task.priority,
    recommendedProducts: (task.recommendedProductSlugs ?? []).map((productSlug) => {
      const product = productLookup.get(productSlug);
      return {
        slug: productSlug,
        name: product?.name ?? productSlug,
        brandName: product?.brand.name,
        price: product ? resolveProductPricing(product).effectivePrice : undefined,
        stock: product?.stock,
      };
    }),
  }));

  const questionItems = (car.questions ?? []).map((question) => ({
    id: question.id,
    authorName: question.authorName,
    question: question.question,
    answer: question.answer,
    status: question.status,
    createdAt: question.createdAt,
    answeredAt: question.answeredAt,
  }));

  const notebook = buildNotebookData({
    title,
    years,
    oilCapacity,
    car: {
      manufacturer: car.manufacturer,
      model: car.model,
      engineType: car.engineType,
      engineCode: car.engineCode,
      viscosity: car.viscosity,
      specification: car.specification,
      overviewDetails: car.overviewDetails,
      engineDetails: car.engineDetails,
      gearboxDetails: car.gearboxDetails,
      maintenanceInfo: car.maintenanceInfo,
      notebookSections: car.notebookSections,
    },
    maintenanceTasks,
    recommendedProductsCount: recommendedProducts.length,
  });
  const notebookProductPanels = buildNotebookProductPanels({
    carSlug: car.slug,
    carName: title,
    pages: notebook.pages,
    products: recommendedProducts,
  });
  const engineOilPage = notebook.pages.find((page) => page.id === "engine-oil");
  const gearboxOilPage = notebook.pages.find((page) => page.id === "gearbox-oil");
  const quickHighlights = [
    {
      title: "روغن موتور پیشنهادی",
      value: engineOilPage?.highlights?.find((item) => item.label === "ویسکوزیته")?.value ?? car.viscosity ?? "ثبت نشده",
      helper:
        engineOilPage?.highlights?.find((item) => item.label === "استاندارد")?.value ??
        car.specification ??
        "استاندارد API/ACEA هنوز ثبت نشده است.",
    },
    {
      title: "حجم روغن موتور",
      value: oilCapacity,
      helper: "مقدار سرویس را همراه با فیلتر روغن چک کنید.",
    },
    {
      title: "خلاصه گیربکس",
      value:
        gearboxOilPage?.highlights?.find((item) => item.label === "نوع گیربکس")?.value ??
        gearboxOilPage?.highlights?.find((item) => item.label === "بازه سرویس")?.value ??
        "در حال تکمیل",
      helper: "جزئیات کامل‌تر و محصولات سازگار را در تب روغن گیربکس ببینید.",
    },
    {
      title: "محصولات سازگار",
      value: `${recommendedProducts.length.toLocaleString("fa-IR")} مورد`,
      helper: "کالاهای متصل‌شده به این خودرو را از همین صفحه یا لیست محصولات ببینید.",
    },
  ];

  return (
    <div className="container-zen space-y-8 py-6 md:py-8">
      {schemaConfig.enabled ? <StructuredData data={buildBreadcrumbStructuredData([
        { name: "خانه", url: SITE_URL },
        { name: "دفترچه خودروها", url: `${SITE_URL}/cars` },
        { name: title, url: `${SITE_URL}/cars/${encodeURIComponent(car.slug)}` },
      ])} /> : null}
      {schemaConfig.enabled ? <StructuredData data={buildCarPageStructuredData(car)} /> : null}
      {schemaConfig.enabled && configuredFaq.length ? <StructuredData data={buildFaqStructuredData(configuredFaq)} /> : null}
      {schemaConfig.enabled && schemaConfig.customJson ? <StructuredData data={JSON.parse(schemaConfig.customJson)} /> : null}
      <EngagementTracker entityType="car" entityId={car.id} eventType="notebook_view" metadata={{ slug: car.slug }} />

      <Breadcrumb items={[{ href: "/", label: "خانه" }, { href: "/cars", label: "دفترچه خودروها" }, { label: title }]} />

      <section
        className={`relative grid gap-5 overflow-hidden border-y border-white/10 bg-primary p-5 text-white sm:p-6 md:p-8 ${
          car.imageUrl ? "lg:grid-cols-[1fr_360px]" : ""
        }`}
      >
        <div className="min-w-0">
          <h1 className="text-[1.75rem] font-black leading-[1.55] tracking-[-0.035em] md:text-4xl">{title}</h1>
          <p className="mt-3 max-w-3xl text-sm leading-8 text-white/75">
            اطلاعات فنی، روغن موتور مناسب، حجم روغن، فیلترهای سازگار و محصولات پیشنهادی این خودرو را یک‌جا ببینید.
          </p>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs font-bold text-white/65">
            <span>سال ساخت: {years}</span>
            <span>روغن: {car.viscosity ?? "ثبت نشده"}</span>
            <span>حجم: {oilCapacity}</span>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link href={`/products?car=${car.slug}`} className="btn-primary w-fit px-4">مشاهده محصولات سازگار</Link>
            {modelHub ? (
              <Link href={modelHub.href} className="inline-flex min-h-11 items-center text-sm font-extrabold text-white/75 transition hover:text-white">
                مشخصات و راهنمای جامع {modelHub.label}
              </Link>
            ) : null}
            <Link href="/support" className="inline-flex min-h-11 items-center text-sm font-extrabold text-white/75 transition hover:text-white">مشاوره تخصصی</Link>
          </div>
        </div>
        {car.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={car.imageUrl} alt={title} className="aspect-[4/3] h-full w-full rounded-lg object-cover" loading="lazy" />
        ) : null}
      </section>

      {car.topContent ? <section className="rounded-2xl border border-border bg-surface p-5 text-sm leading-8 text-text-muted" dangerouslySetInnerHTML={{ __html: sanitizeManagedHtml(car.topContent) }} /> : null}

      {car.videoUrl || car.audioUrl || configuredFaq.length ? (
        <section className="space-y-4 border-y border-border py-6">
          {car.videoUrl ? <div className="rounded-2xl border border-border bg-white p-5"><h2 className="text-lg font-extrabold text-text-strong">{car.videoTitle || `ویدیوی راهنمای ${title}`}</h2>{car.videoDescription ? <p className="mt-2 text-sm leading-7 text-text-muted">{car.videoDescription}</p> : null}<a className="mt-3 inline-flex min-h-11 items-center rounded-lg bg-primary px-4 text-sm font-bold text-white" href={car.videoUrl} rel="nofollow noopener" target="_blank">مشاهده ویدیو</a></div> : null}
          {car.audioUrl ? <div className="rounded-2xl border border-border bg-white p-5"><h2 className="text-lg font-extrabold text-text-strong">{car.audioTitle || `راهنمای صوتی ${title}`}</h2><audio className="mt-3 w-full" controls src={car.audioUrl} />{car.audioTranscript ? <details className="mt-3 text-sm text-text-muted"><summary className="cursor-pointer font-bold">متن پیاده‌سازی‌شده</summary><p className="mt-2 leading-7">{car.audioTranscript}</p></details> : null}</div> : null}
          {configuredFaq.length ? <div><h2 className="mb-3 text-lg font-extrabold text-text-strong">سوالات متداول {title}</h2><div className="space-y-2">{configuredFaq.map((faq, index) => <details className="rounded-xl border border-border bg-white p-4" key={`${faq.question}-${index}`}><summary className="cursor-pointer font-bold">{faq.question}</summary><p className="mt-2 text-sm leading-7 text-text-muted">{faq.answer}</p></details>)}</div></div> : null}
        </section>
      ) : null}

      <section className="space-y-5">
        <div className="border-b border-border pb-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0">
              <h2 className="section-title">دفترچه تخصصی این خودرو</h2>
              <p className="mt-2 max-w-3xl text-sm leading-7 text-text-muted">
                هر بخش فقط اطلاعات همان سیستم خودرو را نشان می‌دهد تا روی موبایل هم سریع‌تر خوانده شود.
              </p>
            </div>
            <Link href={`/products?car=${car.slug}`} className="inline-flex min-h-11 items-center text-sm font-extrabold text-primary-accent-strong">مشاهده محصولات سازگار</Link>
          </div>

          <dl className="-mx-4 mt-5 flex snap-x overflow-x-auto px-4 scrollbar-none sm:mx-0 sm:grid sm:grid-cols-2 sm:px-0 xl:grid-cols-4">
            {quickHighlights.map((item) => (
              <QuickHighlightCard key={item.title} title={item.title} value={item.value} helper={item.helper} />
            ))}
          </dl>
        </div>
        <CarNotebook pages={notebook.pages} productPanels={notebookProductPanels} />
      </section>

      {recommendedProducts.length > 0 && (
        <section className="space-y-5">
          <div className="section-heading">
            <div>
              <h2 className="section-title">محصولات مناسب این خودرو</h2>
              <p className="section-subtitle">روغن‌ها و فیلترهای متصل‌شده به دفترچه فنی {title}</p>
            </div>
            <Link href={`/products?car=${car.slug}`} className="text-link-zen inline-flex min-h-11 items-center text-sm font-bold">مشاهده همه</Link>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {recommendedProducts.slice(0, 8).map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        </section>
      )}

      <section className="grid gap-6 lg:grid-cols-2">
        <QuestionForm type="car" slug={car.slug} title={`سوالات شما درباره ${title}`} />
        <QuestionList items={questionItems} emptyMessage="هنوز سوالی برای این خودرو ثبت نشده است." />
      </section>

      {relatedPosts.length > 0 && (
        <section className="space-y-5">
          <h2 className="section-title">مطالب مرتبط با نگهداری {title}</h2>
          <div className="divide-y divide-border border-y border-border">
            {relatedPosts.map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className={post.coverImage ? "group grid grid-cols-[5.5rem_minmax(0,1fr)] gap-3 py-4 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-5" : "group grid gap-2 py-4 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-5"}
              >
                {post.coverImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={post.coverImage} alt="" className="h-16 w-full rounded-lg object-cover sm:h-20" loading="lazy" />
                ) : (
                  <span className="text-xs text-text-subtle">{dateFormatter.format(post.publishedAt)}</span>
                )}
                <span className="min-w-0">
                  {post.coverImage ? <span className="block text-xs text-text-subtle">{dateFormatter.format(post.publishedAt)}</span> : null}
                  <span className="block text-base font-bold leading-7 text-text-strong transition group-hover:text-primary-accent-strong">{post.title}</span>
                  <span className="mt-1 block line-clamp-2 text-sm leading-7 text-text-muted">{post.excerpt}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
      <RelatedContentBlock items={managedRelations} title={`راهنما و محتوای مرتبط با ${title}`} />

      {siblings.length > 0 && (
        <section className="space-y-5">
          <h2 className="section-title">مدل‌های دیگر {car.manufacturer}</h2>
          <div className="divide-y divide-border border-y border-border">
            {siblings.map((sibling) => (
              <Link key={sibling.id} href={`/cars/${sibling.slug}`} className="group flex items-center justify-between gap-4 py-4">
                <span className="flex min-w-0 items-center gap-3">
                  {sibling.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={sibling.imageUrl} alt="" className="h-14 w-16 shrink-0 rounded-lg object-cover" loading="lazy" />
                  ) : null}
                  <span className="min-w-0">
                    <span className="block font-bold text-text-strong transition group-hover:text-primary-accent-strong">{sibling.manufacturer} {sibling.model}</span>
                    <span className="mt-1 block text-xs leading-6 text-text-muted">{sibling.generation ?? "نسل ثبت نشده"} · {sibling.viscosity ?? "ویسکوزیته نامشخص"}</span>
                  </span>
                </span>
                <span aria-hidden="true" className="shrink-0 text-primary-accent-strong">←</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {car.bottomContent ? <section className="rounded-2xl border border-border bg-surface p-5 text-sm leading-8 text-text-muted" dangerouslySetInnerHTML={{ __html: sanitizeManagedHtml(car.bottomContent) }} /> : null}
      <ManagedPageSections pageKey={`/cars/${car.slug}`} />
    </div>
  );
}

function QuickHighlightCard({ title, value, helper }: { title: string; value: string; helper: string }) {
  return (
    <div className="min-w-[210px] snap-start border-l border-border px-4 py-2 first:pr-0 last:border-l-0 sm:min-w-0">
      <dt className="text-[11px] font-bold text-text-subtle">{title}</dt>
      <dd className="mt-2 text-base font-extrabold leading-7 text-text-strong">{value}</dd>
      <dd className="mt-1 line-clamp-2 text-xs leading-6 text-text-muted">{helper}</dd>
    </div>
  );
}
