import Link from "next/link";

import { ProductFilterFields } from "@/components/catalog/product-filter-fields";
import { MobileProductsControls } from "@/components/catalog/mobile-products-controls";
import { ProductCard } from "@/components/product/product-card";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { StorefrontPageIntro } from "@/components/ui/storefront-page-intro";
import { getAllProductsWithFilters, getBrandsWithProductCount, getHighlightedCategories, getProductFilterFacets } from "@/lib/data";
import type { ProductSort } from "@/lib/data";
import { buildCollectionMetadata } from "@/lib/seo";
import { getPaginationParams } from "@/lib/pagination";
import { ManagedPageSections } from "@/components/content/managed-page-sections";
import { applyManagedPageMetadata } from "@/lib/managed-page";

type ProductsPageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export const dynamic = "force-dynamic";
export const revalidate = 0;

const sorts: { value: ProductSort; label: string }[] = [
  { value: "bestseller", label: "پرفروش‌ترین" },
  { value: "latest", label: "جدیدترین" },
  { value: "price-asc", label: "ارزان‌ترین" },
  { value: "price-desc", label: "گران‌ترین" },
  { value: "rating", label: "بالاترین امتیاز" },
];
const allowedSorts = sorts.map((item) => item.value);

export async function generateMetadata({ searchParams }: ProductsPageProps) {
  const params = await searchParams;
  const [categories, brands] = await Promise.all([getHighlightedCategories(), getBrandsWithProductCount()]);
  const categoryParam = Array.isArray(params.category) ? params.category[0] : params.category;
  const brandParam = Array.isArray(params.brand) ? params.brand[0] : params.brand;
  const category = categories.find(item => item.slug === categoryParam);
  const brand = brands.find(item => item.slug === brandParam);
  const singleCategory = category && !params.brand;
  const singleBrand = brand && !params.category;
  const fallback = buildCollectionMetadata({
    pathname: "/products",
    title: singleCategory ? `خرید ${category.name} | اویل‌بار` : singleBrand ? `خرید محصولات ${brand.name} | اویل‌بار` : "خرید روغن موتور، روانکار و مکمل خودرو | اویل‌بار",
    description: singleCategory
      ? `بررسی مشخصات فنی، قیمت و موجودی ${category.name} در اویل‌بار. ${category.description ?? "مقایسه برندها و انتخاب محصول مطابق دفترچه خودرو."}`
      : singleBrand ? `محصولات ${brand.name} در فروشگاه اویل‌بار؛ بررسی مشخصات، حجم بسته، قیمت و موجودی و مقایسه محصولات این برند.`
      : "مشخصات، قیمت و موجودی روغن موتور، روغن گیربکس، ضدیخ و اکتان بوستر را بررسی کنید و براساس استاندارد و سازگاری خودرو انتخاب کنید.",
    searchParams: params,
    maxPageSize: 12,
    indexableFilter: singleCategory ? "category" : singleBrand ? "brand" : undefined,
  });
  return applyManagedPageMetadata("/products", fallback);
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const params = await searchParams;
  const listParam = (key: string) => {
    const value = params[key];
    return (Array.isArray(value) ? value : value ? [value] : []).filter((item): item is string => typeof item === "string" && item.trim().length > 0);
  };
  const search = typeof params.search === "string" ? params.search : undefined;
  const category = listParam("category");
  const brand = listParam("brand");
  const car = typeof params.car === "string" ? params.car : undefined;
  const viscosity = listParam("viscosity");
  const oilType = listParam("oilType");
  const minPrice = typeof params.minPrice === "string" ? Number(params.minPrice) || undefined : undefined;
  const maxPrice = typeof params.maxPrice === "string" ? Number(params.maxPrice) || undefined : undefined;
  const inStock = params.inStock === "1";
  const minRating = typeof params.minRating === "string" ? Number(params.minRating) || undefined : undefined;
  const sort = typeof params.sort === "string" && allowedSorts.includes(params.sort as ProductSort) ? (params.sort as ProductSort) : "latest";
  const { page } = getPaginationParams(params, { defaultPageSize: 12, maxPageSize: 12 });

  const [categories, brands, facets, productsResult] = await Promise.all([
    getHighlightedCategories(),
    getBrandsWithProductCount(),
    getProductFilterFacets(),
    getAllProductsWithFilters({ search, category, brand, car, viscosity, oilType, minPrice, maxPrice, inStock, minRating, sort, page }),
  ]);

  const { items, pageInfo } = productsResult;
  const sortLabel = sorts.find((item) => item.value === sort)?.label ?? sorts[0].label;
  const categoryName = category.length === 1 ? categories.find((item) => item.slug === category[0])?.name : undefined;
  const brandName = brand.length === 1 ? brands.find((item) => item.slug === brand[0])?.name : undefined;
  const activeFilters = [
    search,
    categoryName || (category.length > 1 ? `${category.length.toLocaleString("fa-IR")} دسته` : category[0]),
    brandName || (brand.length > 1 ? `${brand.length.toLocaleString("fa-IR")} برند` : brand[0]),
    viscosity.length > 1 ? `${viscosity.length.toLocaleString("fa-IR")} گرید` : viscosity[0],
    oilType.length > 1 ? `${oilType.length.toLocaleString("fa-IR")} نوع روغن` : oilType[0],
    car,
    minPrice ? `از ${minPrice.toLocaleString("fa-IR")}` : null,
    maxPrice ? `تا ${maxPrice.toLocaleString("fa-IR")}` : null,
    inStock ? "فقط موجود" : null,
    minRating ? `${minRating} ستاره و بیشتر` : null,
  ].filter(Boolean) as string[];

  const filterDefaults = { brand, car, category, viscosity, oilType, inStock, maxPrice, minPrice, minRating, search, sort };

  return (
    <div className="container-zen py-5 sm:py-6 md:py-8">
      <Breadcrumb items={[{ href: "/", label: "خانه" }, { label: "فروشگاه" }]} />
      <ManagedPageSections pageKey="/products" position="top" />

      <StorefrontPageIntro
        compact
        actions={(
          <Link className="inline-flex min-h-11 items-center px-1 text-sm font-extrabold text-primary-accent-strong transition hover:text-[#B45309] md:min-h-10" href="/products/compare">
            مقایسه محصولات
          </Link>
        )}
        className="mb-5 mt-3 sm:mb-6 sm:mt-4"
        description="بر اساس برند، ویسکوزیته، نوع روغن یا سازگاری خودرو، انتخاب مناسب را سریع‌تر پیدا کنید."
        meta={`${pageInfo.total.toLocaleString("fa-IR")} کالا در فروشگاه`}
        title="فروشگاه تخصصی روغن موتور و فیلتر"
        tone="plain"
      />

      <MobileProductsControls
        activeFilters={activeFilters}
        brands={brands.map((item) => ({ id: item.id, name: item.name, slug: item.slug }))}
        categories={categories.map((item) => ({ id: item.id, name: item.name, slug: item.slug }))}
        currentSortLabel={sortLabel}
        defaults={filterDefaults}
        oilTypes={facets.oilTypes}
        resultsCount={pageInfo.total}
        sorts={sorts}
        viscosities={facets.viscosities}
      />

      <form className="mt-5 grid gap-6 lg:mt-0 lg:grid-cols-[260px_minmax(0,1fr)]" method="get">
        <aside className="hidden h-fit border-l border-border pl-5 lg:sticky lg:top-28 lg:block">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-extrabold text-text-strong">فیلترها</h2>
            <Link className="text-xs font-bold text-primary-accent-strong" href="/products">
              حذف همه
            </Link>
          </div>
          <input name="page" type="hidden" value="1" />
          <ProductFilterFields
            brands={brands}
            categories={categories}
            defaults={filterDefaults}
            oilTypes={facets.oilTypes}
            viscosities={facets.viscosities}
          />
          <button className="btn-primary mt-5 !min-h-10 !rounded-lg px-5 text-sm">اعمال فیلتر</button>
        </aside>

        <section className="min-w-0">
          <div className="mb-5 hidden items-center justify-between gap-3 lg:flex">
            <div className="flex min-h-8 min-w-0 flex-wrap gap-2">
              {activeFilters.length ? (
                activeFilters.map((item) => (
                  <span key={item} className="inline-flex items-center gap-1.5 text-xs font-medium text-text-muted">
                    <span aria-hidden="true" className="h-1 w-1 rounded-full bg-primary-accent-strong" />
                    {item}
                  </span>
                ))
              ) : (
                <span className="text-sm text-text-muted">همه محصولات فروشگاه</span>
              )}
            </div>
            <label className="flex items-center gap-2 text-xs font-bold text-text">
              مرتب‌سازی
              <select className="input-zen !min-h-10 rounded-xl px-3 py-2" defaultValue={sort} name="sort">
                {sorts.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
              <button className="inline-flex min-h-10 items-center px-2 text-xs font-extrabold text-primary-accent-strong">اعمال</button>
            </label>
          </div>

          {items.length ? (
            <div className="grid grid-cols-1 gap-x-4 gap-y-6 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {items.map((product, index) => (
                <ProductCard key={product.id} priority={index === 0} product={product} />
              ))}
            </div>
          ) : (
            <EmptyState
              actionHref="/products"
              actionLabel="حذف فیلترها"
              description="فیلترها را تغییر دهید یا از راهنمای انتخاب روغن کمک بگیرید."
              title="محصولی با این فیلترها پیدا نشد"
            />
          )}

          <Pagination pageInfo={pageInfo} pathname="/products" searchParams={params} />
        </section>
      </form>
      <div className="mt-8 space-y-6"><ManagedPageSections pageKey="/products" position="bottom" /></div>
    </div>
  );
}
