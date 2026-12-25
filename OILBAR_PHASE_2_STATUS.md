# وضعیت فاز دوم اویل‌بار (الزامات ۲۱ تا ۴۳)

این فایل در طول پیاده‌سازی به‌روزرسانی می‌شود. هیچ دادهٔ واقعی یا سازگاری فنی بدون ورود/تأیید مدیر تولید نمی‌شود.

| الزام | وضعیت | توضیح |
|---|---|---|
| ۲۱. بهینه‌سازی تصویر | پیاده‌سازی و Deploy شد | upload pipeline با sharp، WebP/responsive variants، MediaAsset و sync ۶۷۹ فایل روی production. قابلیت bulk UI کامل نیازمند ادامهٔ کار رسانه است. |
| ۲۲. تنوع محصول | پیاده‌سازی و Deploy شد | variant selector، قیمت/موجودی/شناسه، cart/checkout/order و migration چند variant. گروه‌بندی خودکار عمداً بدون ادغام مخرب باقی مانده است. |
| ۲۳. مشخصات فنی | پیاده‌سازی و Deploy شد | مدل attribute definition/value، واحد/نوع/فیلتر و فرم مدیریت در `/admin?tab=catalog-advanced`. |
| ۲۴. سازگاری خودرو | ناقص | مدل و فیلدهای تأیید/منبع اضافه شده و نمایش فعلی حفظ شده؛ import/bulk editor و اعتبارسنجی کامل هنوز باقی است. |
| ۲۵. محصولات مشابه | پیاده‌سازی و Deploy شد | پیشنهاد دستی واقعی + تطبیق خودکار فنی (category/viscosity/oil type/tags)، بدون brand-only و نمایش پیشنهاد دستی در محصول. |
| ۲۶. نظرات و پرسش‌ها | پیاده‌سازی و Deploy شد | moderation، پاسخ مدیر، status و AggregateRating فقط از APPROVED؛ ابزار bulk/search کامل هنوز باقی است. |
| ۲۷. ارسال و مرجوعی | پیاده‌سازی و Deploy شد | StorePolicy با scope سراسری/دسته/محصول و نمایش policyهای قابل اعمال. اتصال کامل همهٔ policyها به schema نیازمند تکمیل تنظیمات محتواست. |
| ۲۸. پاک‌سازی محتوا | پیاده‌سازی و Deploy شد | بخش‌های خالی/FAQ پیش‌فرض حذف و محتوای مدیریت‌شده یکتا رندر می‌شود. |
| ۲۹. منبع و تاریخ محصول | پیاده‌سازی و Deploy شد | فیلدهای source/reference/meaningful update/verified date و نمایش اختیاری در صفحه محصول. |
| ۳۰. دسته‌بندی پیشرفته | پیاده‌سازی و Deploy شد | parent/child و guideTable/related articles با فرم مدیریت و جدول responsive. CSV builder هنوز باقی است. |
| ۳۱. فیلترهای پیشرفته | ناقص | فیلترهای اصلی فعلی حفظ شده‌اند؛ multi-select/category-configured landing pages هنوز باید تکمیل شوند. |
| ۳۲. صفحات برند | پیاده‌سازی و Deploy شد | فیلدهای هویتی، کشور، سازنده، محتوا، گواهی‌ها و SEO در admin و storefront. ویدئو/ویس اختصاصی برند نیازمند اتصال به CMS است. |
| ۳۳. تجمیع URL برند | ناقص | canonicalهای موجود حفظ شده‌اند؛ redirect هوشمند brand-only و pagination هنوز نیازمند تکمیل است. |
| ۳۴. بانک خودرو ایران | ناقص | مدل داده و صفحات موجودند؛ CRUD/import taxonomy ایرانی نیازمند دادهٔ تأییدشدهٔ مدیر است و عمداً fake data ایجاد نشده. |
| ۳۵. URL خودرو | پیاده‌سازی و Deploy شد | slug/canonical/previousSlugs و صفحات clean موجود؛ ثبت redirect خودکار هنگام تغییر slug هنوز باقی است. |
| ۳۶. SEO خودرو | پیاده‌سازی و Deploy شد | title/H1/meta/canonical/noIndex/top/bottom/FAQ/schema در مدل و admin/storefront. |
| ۳۷. پیشنهاد فنی خودرو | ناقص | فیلدهای requirements/isVerified اضافه شده؛ موتور چندشرطی verified هنوز باید تکمیل شود. |
| ۳۸. مشخصات و مقایسه خودرو | ناقص | technicalSpecs و نمایش notebook موجود؛ comparison builder مستقل هنوز باقی است. |
| ۳۹. شمارش واقعی خودرو | ناقص | صفحات از relationها استفاده می‌کنند؛ کارت‌های شمارش همهٔ سطوح هنوز audit نشده‌اند. |
| ۴۰. جست‌وجوی خودرو صفحه اصلی | ناقص | selector موجود؛ سال/موتور وابسته و widget کامل مدیریت‌شونده هنوز باید تکمیل شود. |
| ۴۱. ویرایشگر مقاله | پیاده‌سازی و Deploy شد | editor RTL با heading/list/quote/table/card insertion، محصول کارت پویا و sanitization. version history/autosave هنوز باقی است. |
| ۴۲. قابلیت‌های خودکار مقاله | پیاده‌سازی و Deploy شد | TOC/anchor/reading time/date/progress و تنظیمات global در storefront/admin. |
| ۴۳. باکس نویسنده | پیاده‌سازی و Deploy شد | author route، author box، ارتباط مقاله/نویسنده و structured author data. |

## اصول اجرا

- از مدل‌ها و CMS موجود استفاده می‌شود و سیستم موازی ساخته نمی‌شود.
- ادغام خودکار محصولات یا تولید دادهٔ فنی فقط برای گروه‌های کاملاً قطعی مجاز است؛ موارد مبهم برای بازبینی مدیر می‌مانند.
- قبل از انتشار migration و build، تست‌های واحد/یکپارچه و smoke production اجرا می‌شوند.

## شواهد انتشار این دور

- Commitهای اصلی: `f5fbee2`, `3824a80`, `d894c64`, `b8702f3` روی `main`.
- Migrationهای production: `20261226030000_phase2_catalog_cms` و `20261226040000_allow_multiple_cart_variants`.
- تست‌ها: ۲۲۹/۲۲۹ موفق، `tsc --noEmit` موفق، lint بدون error، production build موفق.
- Smoke: `/`, `/admin/login`, `/products`, `/cars`, `/sitemap.xml`, `/robots.txt` کد ۲۰۰؛ مسیر ناشناخته کد ۴۰۴؛ سرویس `oilbar-web.service` فعال.
- بکاپ: `/opt/oilbar-backups/phase2-20261225230603` شامل database، env، nginx و public assets.
