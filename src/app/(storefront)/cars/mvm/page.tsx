import Link from "next/link";

import { StructuredData } from "@/components/seo/structured-data";
import { CarCard } from "@/components/catalog/car-card";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { getPaginatedCarsWithProducts } from "@/lib/data";
import { buildBreadcrumbStructuredData, buildItemListStructuredData, buildPageMetadata, SITE_URL } from "@/lib/seo";

const MVM_PAGE_PATH = "/cars/mvm";

export const metadata = buildPageMetadata({
  pathname: MVM_PAGE_PATH,
  title: "دفترچه خودروهای ام وی ام | روغن موتور و سرویس MVM",
  description: "راهنمای روغن موتور، روغن گیربکس، حجم سرویس و محصولات سازگار خودروهای ام وی ام شامل 110، 315، 530، 550، X22، X33، X55 و X77.",
  imageUrl: "/vehicles/mvm/mvm-x55pro.webp",
});

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function MvmCarsPage() {
  const { items: cars } = await getPaginatedCarsWithProducts({ manufacturer: "ام وی ام", page: 1, pageSize: 48 });
  const itemList = cars.map((car) => ({
    name: `${car.manufacturer} ${car.model}`,
    pathname: `/cars/${car.slug}`,
  }));

  return (
    <div className="container-zen space-y-8 py-6 md:py-8">
      <StructuredData data={buildBreadcrumbStructuredData([
        { name: "خانه", url: SITE_URL },
        { name: "دفترچه خودروها", url: `${SITE_URL}/cars` },
        { name: "ام وی ام", url: `${SITE_URL}${MVM_PAGE_PATH}` },
      ])} />
      <StructuredData data={buildItemListStructuredData({ name: "دفترچه خودروهای ام وی ام", pathname: MVM_PAGE_PATH, items: itemList })} />

      <Breadcrumb items={[{ href: "/", label: "خانه" }, { href: "/cars", label: "دفترچه خودروها" }, { label: "ام وی ام" }]} />

      <header className="border-y border-white/10 bg-primary p-6 text-white md:p-9">
        <p className="text-xs font-extrabold text-primary-accent">راهنمای جامع MVM</p>
        <h1 className="mt-2 text-3xl font-black leading-[1.55] md:text-4xl">دفترچه خودروهای ام وی ام</h1>
        <p className="mt-4 max-w-4xl text-sm leading-8 text-white/75 md:text-base">
          انتخاب روغن موتور و گیربکس ام وی ام را بر اساس مدل، نسل، کد موتور و تیپ خودرو انجام دهید. برای هر نسخه، حجم سرویس، اطلاعات فنی، دفترچه و محصولات سازگار همان خودرو جداگانه نمایش داده می‌شود.
        </p>
        <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm font-bold text-white/70">
          <span>{cars.length.toLocaleString("fa-IR")} نسخهٔ فعال</span>
          <Link className="text-primary-accent transition hover:text-white" href="/cars">مشاهده همهٔ خودروها ←</Link>
        </div>
      </header>

      <section className="space-y-4" aria-labelledby="mvm-models-title">
        <div>
          <h2 className="section-title" id="mvm-models-title">مدل‌ها و نسخه‌های ثبت‌شدهٔ ام وی ام</h2>
          <p className="section-subtitle">با ورود به هر دفترچه، محصولات مرتبط همان نسخه را ببینید.</p>
        </div>
        <div className="grid border-t border-border md:grid-cols-2 md:gap-x-6">
          {cars.map((car) => <CarCard car={car} key={car.id} />)}
        </div>
      </section>

      <section className="grid gap-6 border-t border-border pt-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(280px,0.7fr)]">
        <div className="space-y-3">
          <h2 className="section-title">راهنمای انتخاب روغن برای MVM</h2>
          <p className="text-sm leading-8 text-text-muted">برای خودروهای ام وی ام، یکسان‌بودن نام مدل به‌تنهایی کافی نیست؛ موتور، سال تولید، گیربکس و تیپ خودرو می‌تواند گرید و حجم روغن را تغییر دهد. قبل از خرید، دفترچه نسخه دقیق خودرو را باز کنید و گرانروی و استاندارد درج‌شده را با محصول مقایسه کنید.</p>
          <p className="text-sm leading-8 text-text-muted">محصولات اکتان و شویندهٔ سوخت برای نسخه‌های بنزینی در صفحهٔ دفترچه با برچسب جداگانه نمایش داده می‌شوند. خودروی برقی MVM Arrizo 5 EV به روغن موتور احتراقی یا مکمل بنزین نیاز ندارد.</p>
        </div>
        <aside className="border-r-2 border-primary-accent-strong bg-surface px-5 py-4">
          <h2 className="text-base font-extrabold text-text-strong">مدل‌های اصلی این صفحه</h2>
          <p className="mt-2 text-sm leading-8 text-text-muted">110، 315، 530، 550، X22، X33، X33S، X55، X55 Pro، X77 و نسخهٔ برقی Arrizo 5.</p>
        </aside>
      </section>
    </div>
  );
}
