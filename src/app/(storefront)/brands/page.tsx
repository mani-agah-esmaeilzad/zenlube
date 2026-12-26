import { BrandCard } from "@/components/catalog/brand-card";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { StorefrontPageIntro } from "@/components/ui/storefront-page-intro";
import { getPaginatedBrandsWithProductCount } from "@/lib/data";
import { getPaginationParams } from "@/lib/pagination";
import { buildCollectionMetadata } from "@/lib/seo";
import { ManagedPageSections } from "@/components/content/managed-page-sections";
import { applyManagedPageMetadata } from "@/lib/managed-page";

type BrandsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateMetadata({ searchParams }: BrandsPageProps) {
  const fallback = buildCollectionMetadata({ pathname: "/brands", title: "برندهای روغن موتور و محصولات مصرفی خودرو | اویل‌بار", description: "برندهای روغن موتور، روغن گیربکس و مکمل خودرو در اویل‌بار؛ انتخاب برند و مشاهده مشخصات و موجودی محصولات.", searchParams: await searchParams });
  return applyManagedPageMetadata("/brands", fallback);
}

export default async function BrandsPage({ searchParams }: BrandsPageProps) {
  const params = await searchParams;
  const { page, pageSize } = getPaginationParams(params, { defaultPageSize: 12, maxPageSize: 48 });
  const { items: brands, pageInfo } = await getPaginatedBrandsWithProductCount({ page, pageSize });
  const availableBrands = brands.filter((brand) => brand._count.products > 0);

  return (
    <div className="container-zen space-y-5 py-5 sm:py-6 md:py-8">
      <ManagedPageSections pageKey="/brands" position="top" />
      <StorefrontPageIntro
        compact
        description="برندهای دارای محصول فعال را سریع ببینید و وارد صفحه محصولات همان برند شوید."
        meta={`${availableBrands.length.toLocaleString("fa-IR")} برند دارای محصول`}
        title="برندهای تخصصی Oilbar"
        tone="plain"
      />
      {brands.length > 0 ? (
        <div className="space-y-7">
          {availableBrands.length ? (
            <section>
              <div className="mb-3 flex items-baseline justify-between gap-3">
                <h2 className="text-lg font-extrabold text-text-strong">برندهای موجود در فروشگاه</h2>
                <span className="text-xs font-bold text-text-muted">{availableBrands.length.toLocaleString("fa-IR")} برند</span>
              </div>
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {availableBrands.map((brand) => <BrandCard key={brand.id} brand={brand} />)}
              </div>
            </section>
          ) : null}
        </div>
      ) : (
        <EmptyState compact title="هنوز برندی ثبت نشده است" />
      )}
      <Pagination pathname="/brands" searchParams={params} pageInfo={pageInfo} />
      <ManagedPageSections pageKey="/brands" position="bottom" />
    </div>
  );
}
