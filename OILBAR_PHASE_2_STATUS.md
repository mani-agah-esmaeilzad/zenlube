# وضعیت اجرایی فاز دوم اویل‌بار — الزامات ۲۱ تا ۴۳

این جدول معیارهای فنی را از «صرفاً وجود مدل/فرم» جدا می‌کند. ✅ یعنی در این انتشار قابل استفاده و تست شده است؛ ⚠️ یعنی زیرساخت یا بخشی از مسیر آماده است اما تمام معیار پذیرش آن الزام هنوز تکمیل نشده و نباید به‌عنوان قابلیت کامل معرفی شود.

| الزام | دیتابیس | Backend/API | پنل مدیریت RTL | اتصال فروشگاه | تست | استقرار فعلی |
|---|---|---|---|---|---|---|
| ۲۱ رسانه و بهینه‌سازی | ✅ MediaAsset، variants، usage | ✅ upload، WebP/responsive، حذف امن و شمارش استفاده | ✅ آپلود گروهی، progress، alt/title، فیلتر وضعیت | ✅ مسیرهای محلی رسانه | ✅ پوشش sync و validation | ✅ ۶۷۹ فایل؛ ۶۵۸ بهینه، ۲۱ بدون نیاز |
| ۲۲ تنوع محصول | ✅ Variant + ProductGroup/Member/Migration، cart/order relation | ✅ پیش‌نمایش تعارض، اعمال امن، redirect و rollback تراکنشی | ✅ `/admin?tab=catalog-groups` جادوگر فارسی و تاریخچه | ✅ تنوع‌ها، سفارش‌ها و محصولات اصلی حفظ می‌شوند | ✅ تست conflict preview و rollback safeguards | ✅ migration `20261226070000_product_grouping` |
| ۲۳ مشخصات فنی | ✅ definition/value/options | ✅ validation و ذخیره مقدار | ✅ تعریف ویژگی و مقدار | ✅ آمادهٔ استفاده در فیلتر/مقایسه | ✅ typecheck | ✅ |
| ۲۴ سازگاری خودرو | ✅ ProductCar با منبع/سال/موتور/تأیید | ✅ CRUD، CSV و حذف امن | ✅ فرم جست‌وجو/ورود CSV | ✅ رابطهٔ دوطرفه و نمایش فعلی | ✅ موتور compatibility | ✅ |
| ۲۵ محصولات مشابه | ✅ rule/recommendation | ✅ manual + technical matching | ✅ قانون و پیشنهاد دستی | ✅ نمایش پیشنهادهای واقعی | ✅ matching بدون brand-only | ✅ |
| ۲۶ نظرات و پرسش‌ها | ✅ status/response/votes | ✅ moderation، پاسخ، pagination و search | ✅ bulk moderation و فیلتر | ✅ فقط APPROVED در storefront | ✅ تست moderation/aggregate | ✅ |
| ۲۷ ارسال و مرجوعی | ✅ StorePolicy با scope و settings ساختاریافته | ✅ inheritance و تولید OfferShippingDetails/MerchantReturnPolicy با حذف فیلدهای خالی | ✅ فرم بصری کشور/هزینه/زمان/مرجوعی و هشدار | ✅ JSON-LD محصول از سیاست واقعی سراسری/دسته/محصول ساخته می‌شود | ✅ تست inheritance و schema omission | ✅ |
| ۲۸ پاک‌سازی محتوا | ✅ | ✅ حذف بخش‌های پیش‌فرض تکراری | ✅ | ✅ رندر یکتا | ✅ | ✅ |
| ۲۹ منبع و تاریخ محصول | ✅ فیلدهای منبع/تاریخ/تأیید | ✅ | ✅ فیلدهای قابل ویرایش | ✅ نمایش کنترل‌شده | ✅ | ✅ |
| ۳۰ مدیریت دسته | ✅ parent/guideTable/related articles | ✅ ذخیره JSON امن با CSV parser/serializer UTF-8 | ✅ import preview، خطای ردیف، drag/drop ردیف/ستون، کپی/حذف | ✅ جدول پس از refresh ویرایش‌شده رندر می‌شود | ✅ تست CSV فارسی و export | ✅ |
| ۳۱ فیلتر پیشرفته | ✅ filter config/landing | ✅ multi-select URL، counts و landing route | ✅ پیکربندی دسته‌ای و noindex/canonical | ✅ فیلتر چندانتخابی، drawer موبایل، landing و sitemap | ✅ normalization و regression | ✅ migration ۵ |
| ۳۲ صفحات برند | ✅ محتوای برند، FAQ، media، section order | ✅ save و structured data FAQ | ✅ محتوای SEO/رسانه/FAQ/صوت | ✅ storefront brand sections | ✅ build/smoke | ✅ migration ۶ |
| ۳۳ تجمیع URL برند | ✅ redirect model موجود | ✅ brand-only normalization، صفحه‌بندی، unknown/meaningful filter guard | ✅ مسیر redirect عمومی و خودکار middleware | ✅ `/products?brand=x` به 301 `/brands/x`؛ فیلتر ترکیبی حفظ می‌شود | ✅ تست redirect isolation | ✅ |
| ۳۴ بانک خودرو ایران | ✅ Car taxonomy + trim/isVerified و روابط | ✅ validation سال، import و export کامل CSV، bulk update | ✅ CRUD، قالب CSV، خروجی، فهرست وضعیت و bulk controls | ✅ صفحات خودرو بدون ساخت دادهٔ فنی جعلی | ✅ validation/typecheck | ✅ migration `20261226071000_vehicle_management_fields` |
| ۳۵ URL خودرو | ✅ previousSlugs | ✅ تغییر slug و 301 خودکار | ✅ slug conflict در فرم CRUD | ✅ canonical/sitemap از slug فعلی | ✅ | ✅ |
| ۳۶ SEO خودرو | ✅ SEO/H1/canonical/noindex/content | ✅ metadata و schema | ✅ | ✅ | ✅ | ✅ |
| ۳۷ موتور پیشنهاد خودرو | ✅ requirements/isVerified و منبع | ✅ preview یکسان با matcher برای match/exclusion/reason/source/verification | ✅ فرم سازگاری و نمایش روابط تأییدشده | ✅ صفحات خودرو فقط mapping تأییدشده و سازگار را پیشنهاد می‌کنند | ✅ matcher fixtures و regression | ✅ |
| ۳۸ مقایسه خودرو | ✅ technicalSpecs + ComparisonField/Config | ✅ فیلدهای پویا، ترتیب/visibility و source | ✅ `/admin?tab=catalog-comparison` builder و preview دسکتاپ/موبایل | ✅ `/cars-compare` از فیلدهای منتشرشده استفاده می‌کند | ✅ typecheck/build | ✅ migration `20261226072000_vehicle_comparison_builder` |
| ۳۹ شمارش واقعی | ✅ relationهای واقعی | ✅ queryهای count و visibility | ✅ اعداد پنل/کاتالوگ | ✅ شمارش‌های خودرو و محصول از relation | ✅ pagination/count regression | ✅ |
| ۴۰ جست‌وجوی خودرو صفحه اصلی | ✅ hierarchy شامل سال/تیپ/موتور | ✅ انتخاب وابسته، سال و موتور، reset و query | ✅ فیلدهای بصری تنظیم widget در Homepage manager | ✅ selector واکنش‌گرا و لینک دفترچه با انتخاب‌های دقیق | ✅ typecheck/build | ✅ |
| ۴۱ ویرایشگر مقاله | ✅ BlogPost + Draft/Version | ✅ autosave پیش‌نویس، publish صریح، restore نسخه و conflict-safe draft | ✅ وضعیت ذخیره، interval، هشدار خروج و انتشار دستی | ✅ تا قبل از publish محتوای عمومی تغییر نمی‌کند | ✅ تست‌های مقاله و build | ✅ migration `20261226073000_article_drafts_versions` |
| ۴۲ قابلیت‌های مقاله | ✅ ArticleFeatureSetting | ✅ TOC/anchor/reading-time/progress | ✅ تنظیمات global | ✅ storefront | ✅ | ✅ |
| ۴۳ نویسنده | ✅ Author و article relation | ✅ CRUD و author schema | ✅ فرم نویسنده | ✅ author box/page | ✅ | ✅ |

## انتشار و شواهد این دور

- commitهای این دور: `37b3b55` (نه الزام و migrationها)، `f9742db`، `42aee23`، `9e650ba` و `4f6f7eb` (فعال‌سازی و canonical host برای redirectهای brand-only).
- migrationهای این دور: `20261226070000_product_grouping`، `20261226071000_vehicle_management_fields`، `20261226072000_vehicle_comparison_builder`، `20261226073000_article_drafts_versions`.
- backup: `/opt/oilbar-backups/phase2c-20261226033816` شامل dump واقعی PostgreSQL، `.env`، پیکربندی nginx/systemd و آرشیو رسانه‌ها؛ backup قبلی `/opt/oilbar-backups/phase2b-20261226023804` نیز حفظ شد.
- تست خودکار: ۲۳۵ تست، ۲۳۵ موفق؛ `tsc --noEmit` موفق؛ build موفق؛ lint بدون error (warningهای img/unused موجود).
- build production روی سرور موفق و `oilbar-web.service` فعال است.
- smoke production: `/`، `/admin/login`، `/products`، `/cars`، `/sitemap.xml` و `/robots.txt` کد ۲۰۰؛ مسیر ناشناخته کد ۴۰۴.
- sync رسانهٔ production: ۶۷۹ فایل بررسی، ۶۵۸ بهینه، ۲۱ فایل skipped به‌دلیل فرمت/نیاز نداشتن.

## مسیرهای پنل مدیریت

`/admin?tab=catalog-media`، `catalog-variants`، `catalog-groups`، `catalog-compatibility`، `catalog-interactions`، `catalog-policies`، `catalog-filters`، `catalog-guides`، `catalog-brands`، `catalog-vehicles`، `catalog-comparison` و `catalog-articles`؛ مقایسهٔ خودرو در `/cars-compare`.

این نسخه گروه‌بندی را فقط پس از پیش‌نمایش و تأیید مدیر اعمال می‌کند و دادهٔ فنی خودرو را جعل نمی‌کند.
