# وضعیت اجرایی فاز دوم اویل‌بار — الزامات ۲۱ تا ۴۳

این جدول معیارهای فنی را از «صرفاً وجود مدل/فرم» جدا می‌کند. ✅ یعنی در این انتشار قابل استفاده و تست شده است؛ ⚠️ یعنی زیرساخت یا بخشی از مسیر آماده است اما تمام معیار پذیرش آن الزام هنوز تکمیل نشده و نباید به‌عنوان قابلیت کامل معرفی شود.

| الزام | دیتابیس | Backend/API | پنل مدیریت RTL | اتصال فروشگاه | تست | استقرار فعلی |
|---|---|---|---|---|---|---|
| ۲۱ رسانه و بهینه‌سازی | ✅ MediaAsset، variants، usage | ✅ upload، WebP/responsive، حذف امن و شمارش استفاده | ✅ آپلود گروهی، progress، alt/title، فیلتر وضعیت | ✅ مسیرهای محلی رسانه | ✅ پوشش sync و validation | ✅ ۶۷۹ فایل؛ ۶۵۸ بهینه، ۲۱ بدون نیاز |
| ۲۲ تنوع محصول | ✅ Variant، cart/order relation، redirect | ✅ قیمت/موجودی/شناسه و انتخاب تنوع | ⚠️ CRUD موجود؛ گروه‌بندی/preview/rollback تجمیع هنوز نیازمند workflow مستقل است | ✅ کارت، سبد و checkout تنوع | ✅ migration و variant pricing | ✅ migrationهای ۳ و ۴ |
| ۲۳ مشخصات فنی | ✅ definition/value/options | ✅ validation و ذخیره مقدار | ✅ تعریف ویژگی و مقدار | ✅ آمادهٔ استفاده در فیلتر/مقایسه | ✅ typecheck | ✅ |
| ۲۴ سازگاری خودرو | ✅ ProductCar با منبع/سال/موتور/تأیید | ✅ CRUD، CSV و حذف امن | ✅ فرم جست‌وجو/ورود CSV | ✅ رابطهٔ دوطرفه و نمایش فعلی | ✅ موتور compatibility | ✅ |
| ۲۵ محصولات مشابه | ✅ rule/recommendation | ✅ manual + technical matching | ✅ قانون و پیشنهاد دستی | ✅ نمایش پیشنهادهای واقعی | ✅ matching بدون brand-only | ✅ |
| ۲۶ نظرات و پرسش‌ها | ✅ status/response/votes | ✅ moderation، پاسخ، pagination و search | ✅ bulk moderation و فیلتر | ✅ فقط APPROVED در storefront | ✅ تست moderation/aggregate | ✅ |
| ۲۷ ارسال و مرجوعی | ✅ StorePolicy با scope | ✅ inheritance پایه و policy lookup | ✅ سیاست سراسری/دسته/محصول | ⚠️ متن سیاست متصل است؛ schemaهای OfferShippingDetails/MerchantReturnPolicy نیازمند تکمیل نگاشت محتوایی‌اند | ✅ shipping regression | ✅ |
| ۲۸ پاک‌سازی محتوا | ✅ | ✅ حذف بخش‌های پیش‌فرض تکراری | ✅ | ✅ رندر یکتا | ✅ | ✅ |
| ۲۹ منبع و تاریخ محصول | ✅ فیلدهای منبع/تاریخ/تأیید | ✅ | ✅ فیلدهای قابل ویرایش | ✅ نمایش کنترل‌شده | ✅ | ✅ |
| ۳۰ مدیریت دسته | ✅ parent/guideTable/related articles | ✅ ذخیره JSON امن | ✅ table builder، ردیف/ستون و ترتیب | ⚠️ جدول رندر می‌شود؛ CSV import/export و drag/drop کامل هنوز لازم است | ✅ typecheck | ✅ |
| ۳۱ فیلتر پیشرفته | ✅ filter config/landing | ✅ multi-select URL، counts و landing route | ✅ پیکربندی دسته‌ای و noindex/canonical | ✅ فیلتر چندانتخابی، drawer موبایل، landing و sitemap | ✅ normalization و regression | ✅ migration ۵ |
| ۳۲ صفحات برند | ✅ محتوای برند، FAQ، media، section order | ✅ save و structured data FAQ | ✅ محتوای SEO/رسانه/FAQ/صوت | ✅ storefront brand sections | ✅ build/smoke | ✅ migration ۶ |
| ۳۳ تجمیع URL برند | ✅ redirect model موجود | ✅ chain prevention و API redirect | ⚠️ مدیریت redirect عمومی موجود؛ قواعد اختصاصی brand-filter هنوز نیاز به تست/قواعد بیشتر دارد | ✅ canonical پایه | ✅ redirect safety | ✅ |
| ۳۴ بانک خودرو ایران | ✅ Car taxonomy و مشخصات | ✅ create/update/CSV، slug collision | ✅ CRUD پایه، رسانه و SEO | ✅ صفحات خودرو | ⚠️ bulk edit روابط تخصصی و export کامل هنوز لازم است | ✅ migration ۶ |
| ۳۵ URL خودرو | ✅ previousSlugs | ✅ تغییر slug و 301 خودکار | ✅ slug conflict در فرم CRUD | ✅ canonical/sitemap از slug فعلی | ✅ | ✅ |
| ۳۶ SEO خودرو | ✅ SEO/H1/canonical/noindex/content | ✅ metadata و schema | ✅ | ✅ | ✅ | ✅ |
| ۳۷ موتور پیشنهاد خودرو | ✅ requirements/isVerified | ✅ matcher برای viscosity/API/ACEA/approval/engine/year/fuel/application | ✅ ثبت rule و نتیجهٔ سازگاری | ⚠️ اتصال کامل همهٔ صفحات به preview توضیحی نیازمند تکمیل UI است | ✅ fixtureهای matcher | ✅ |
| ۳۸ مقایسه خودرو | ✅ technicalSpecs | ✅ endpoint/page مقایسهٔ سه خودرو | ⚠️ builder مستقل پنل برای تعریف فیلدها هنوز لازم است | ✅ صفحهٔ `/cars-compare` با انتخاب تا سه خودرو و جدول واکنش‌گرا | ✅ typecheck/build | ✅ |
| ۳۹ شمارش واقعی | ✅ relationهای واقعی | ✅ queryهای count و visibility | ✅ اعداد پنل/کاتالوگ | ✅ شمارش‌های خودرو و محصول از relation | ✅ pagination/count regression | ✅ |
| ۴۰ جست‌وجوی خودرو صفحه اصلی | ✅ hierarchy | ✅ انتخاب وابستهٔ فعلی | ⚠️ تنظیمات widget و انتخاب سال/موتور مستقل هنوز نیازمند تکمیل است | ✅ selector و لینک محصولات | ✅ smoke موجود | ✅ فعلی، ناقص نسبت به scope |
| ۴۱ ویرایشگر مقاله | ✅ BlogPost/author/content | ✅ rich content و sanitizer | ⚠️ editor و کارت‌ها موجود؛ autosave/version/undo-redo کامل نیازمند ادامه است | ✅ TOC/cards/links | ✅ article feature tests | ✅ فعلی، ناقص نسبت به scope |
| ۴۲ قابلیت‌های مقاله | ✅ ArticleFeatureSetting | ✅ TOC/anchor/reading-time/progress | ✅ تنظیمات global | ✅ storefront | ✅ | ✅ |
| ۴۳ نویسنده | ✅ Author و article relation | ✅ CRUD و author schema | ✅ فرم نویسنده | ✅ author box/page | ✅ | ✅ |

## انتشار و شواهد این دور

- commitهای این دور: `a51d088`، `38e2261`، `6361b41` و `d17de4b` روی شاخهٔ `main`.
- migration اعمال‌شده: `20261226060000_brand_vehicle_media_sections`؛ وضعیت Prisma در production: up to date (۳۹ migration).
- backup: `/opt/oilbar-backups/phase2b-20261226023804` شامل `database.sql`، `.env`، پیکربندی nginx/systemd و آرشیو رسانه‌ها.
- تست خودکار: ۲۳۱ تست، ۲۳۱ موفق؛ `tsc --noEmit` موفق؛ lint بدون error (۷ warning مربوط به img/unused موجود).
- build production روی سرور موفق و `oilbar-web.service` فعال است.
- smoke production: `/`، `/admin/login`، `/products`، `/cars`، `/sitemap.xml` و `/robots.txt` کد ۲۰۰؛ مسیر ناشناخته کد ۴۰۴.
- sync رسانهٔ production: ۶۷۹ فایل بررسی، ۶۵۸ بهینه، ۲۱ فایل skipped به‌دلیل فرمت/نیاز نداشتن.

## مسیرهای پنل مدیریت

`/admin?tab=catalog-media`، `catalog-variants`، `catalog-compatibility`، `catalog-interactions`، `catalog-policies`، `catalog-filters`، `catalog-guides`، `catalog-brands`، `catalog-vehicles` و `catalog-articles`؛ مقایسهٔ خودرو در `/cars-compare`.

موارد ⚠️ عمداً به‌عنوان «کامل» علامت نخورده‌اند؛ تکمیل آن‌ها نیازمند ادامهٔ کار مستقل است و دادهٔ فنی یا ادغام مخرب بدون تأیید مدیر انجام نشده است.
