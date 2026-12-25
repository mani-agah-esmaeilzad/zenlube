import { EmptyState } from "@/components/ui/empty-state";
import Link from "next/link";
import { getFeaturedProducts, getHighlightedCategories } from "@/lib/data";
import { ProductCard } from "@/components/product/product-card";
import { getJsonSiteSetting } from "@/lib/site-settings";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "صفحه پیدا نشد | اویل‌بار", robots: { index: false, follow: true } };

export default async function NotFound() {
  const [categories, products, config] = await Promise.all([
    getHighlightedCategories().catch(() => []),
    getFeaturedProducts(4).catch(() => []),
    getJsonSiteSetting("error.404.config", { title: "صفحه موردنظر پیدا نشد", description: "ممکن است آدرس صفحه تغییر کرده باشد یا محتوای موردنظر دیگر در فروشگاه فعال نباشد.", buttonLabel: "بازگشت به فروشگاه", buttonHref: "/products", showSearch: true, showCategories: true, showProducts: true }),
  ]);
  return (
    <div className="site-shell flex min-h-screen flex-col bg-background">
      <div className="site-header-shell"><SiteHeader /></div>
      <main className="site-main flex-1">
        <div className="container-zen py-10 sm:py-12 md:py-16">
          <div className="mx-auto max-w-2xl">
            <EmptyState actionHref={config.buttonHref || "/products"} actionLabel={config.buttonLabel || "بازگشت به فروشگاه"} description={config.description || "ممکن است آدرس صفحه تغییر کرده باشد یا محتوای موردنظر دیگر در فروشگاه فعال نباشد."} title={config.title || "صفحه موردنظر پیدا نشد"} />
            {config.showSearch !== false ? <form action="/products" className="mt-6 flex gap-2" method="get"><input aria-label="جستجوی محصول" className="input-zen flex-1" name="search" placeholder="جستجوی روغن، اکتان یا مکمل" /><button className="btn-primary shrink-0" type="submit">جستجو</button></form> : null}
            {config.showCategories !== false && categories.length ? <div className="mt-6 flex flex-wrap justify-center gap-2">{categories.slice(0, 6).map((category) => <Link className="rounded-full border border-border px-4 py-2 text-xs font-bold text-text-muted hover:border-primary-accent-strong hover:text-primary-accent-strong" href={`/categories/${category.slug}`} key={category.id}>{category.name}</Link>)}</div> : null}
          </div>
          {config.showProducts !== false && products.length ? <section className="mt-12"><h2 className="t-h2 mb-5 text-center">محصولات پیشنهادی</h2><div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div></section> : null}
        </div>
      </main>
      <div className="site-chrome"><SiteFooter /></div>
    </div>
  );
}
