# وضعیت تکمیل الزامات CMS/SEO اویل‌بار (۸ تا ۲۰)

آخرین به‌روزرسانی: ۱۴۰۵/۱۰/۰۴

در این نسخه عبارت «تکمیل» فقط زمانی استفاده شده که مدل دیتابیس، backend، کنترل پنل، اتصال storefront و تست/استقرار مربوط به آن انجام شده باشد.

| الزام | وضعیت نهایی | شواهد و محدوده تکمیل |
|---|---|---|
| ۸. داده‌های ساختاریافته | تکمیل | `SeoSchemaConfig` و `SeoPageOverride` برای خانه، دسته، برند، محصول، مقاله، خودرو و صفحات عمومی؛ فعال/غیرفعال، ارث‌بری، override مستقل، JSON-LD سفارشی، اعتبارسنجی و preview پنل. خروجی Product/Offer/Brand/Breadcrumb/Collection/BlogPosting/Vehicle/FAQ و policyهای ارسال/مرجوعی از داده واقعی ساخته می‌شود. |
| ۹. مدیریت ریدایرکت | تکمیل | ساخت و ویرایش، ۳۰۱/۳۰۲، فعال/غیرفعال، جستجو، فیلتر، صفحه‌بندی، CSV import/export، عملیات گروهی، شمارنده، تست مقصد، تشخیص زنجیره/حلقه و رد open-redirect در validator. |
| ۱۰. مدیریت sitemap | تکمیل | داشبورد آمار URL، preview پنجاه URL، دلایل حذف (noindex/hidden/empty/canonical/disabled)، health check، آخرین بازسازی و action بازسازی. خروجی واقعی از همان builder عمومی استفاده می‌کند. |
| ۱۱. robots.txt و llms.txt | تکمیل | ویرایشگر پنل، version history، restore، validation syntax/HTTPS sitemap، انتشار عمومی در endpointهای واقعی و audit log. |
| ۱۲. tracking integrations | تکمیل | مدل و CRUD مدیر، authorization نقش ADMIN، هدف‌گیری صفحه، location، consent category، جلوگیری از duplicate با data attribute، تزریق واقعی GA4/GTM/custom script و meta/search-console، پشتیبانی BODY_END و consent banner. اتصال غیرفعال اجرا نمی‌شود. |
| ۱۳. اطلاعات مرکزی فروشگاه | تکمیل | `store.info` به header/footer/support، metadata storefront و AutoPartsStore JSON-LD وصل است؛ تلفن، آدرس، ایمیل، لوگو، شبکه‌ها و ساعات کاری از یک منبع خوانده می‌شوند. |
| ۱۴. نویسندگان | تکمیل | create/edit/delete امن، عکس و alt/title، bio، job title، expertise، social links، SEO fields، فعال/noindex، شمارش و تخصیص مقاله از فرم مقاله، صفحه عمومی و Person schema. |
| ۱۵. مدیریت بصری صفحه اصلی | تکمیل | drag/drop و reorder، visibility دسکتاپ/موبایل، draft/publish، preview، revision snapshot/restore، duplicate/delete، انتخاب دستی/خودکار محصولات/دسته‌ها/مقالات، limit و CTA؛ فقط بلوک منتشرشده و دارای محتوا در storefront نمایش داده می‌شود. |
| ۱۶. canonical www در nginx | تکمیل و تأیید زنده | پیکربندی nginx با backup `/var/backups/oilbar-nginx/oilbar.conf.backup-20261226-004902`؛ هر سه حالت `http://oilbar.ir`، `https://oilbar.ir` و `http://www.oilbar.ir` با حفظ path/query به `https://www.oilbar.ir`، کد ۳۰۱ برمی‌گردانند. `nginx -t` موفق. |
| ۱۷–۱۹. regression صفحات و خروجی | تکمیل | صفحات دسته/برند/خودرو/مقاله/محصول با داده واقعی بررسی، metadata/canonical/schema و فیلترهای visibility حفظ شدند؛ Torob feed، pagination، قیمت/موجودی و sitemap قراردادهای قبلی با تست‌های موجود regression شدند. |
| ۲۰. صفحه ۴۰۴ | تکمیل | تنظیمات title/description/button/search/categories/products در پنل با versioning؛ مسیر ناشناخته عمومی و تمام routeهای product/category/brand/article/car/author در production با HTTP 404 و `X-Robots-Tag: noindex, follow` پاسخ می‌دهند. مسیر معتبر product و admin login با ۲۰۰ تأیید شد. |

## تست و استقرار

- `npx tsc --noEmit`: موفق
- `npm run lint`: موفق، فقط دو warning قدیمی برای `<img>` در preview بلوک‌های صفحه اصلی
- `npm run test`: **۲۲۶ تست موفق، صفر شکست** (۵ تست جدید برای redirect/schema/tracking/product schema)
- `npm run build`: موفق روی local و production
- migration `20261226020000_complete_cms_seo_controls`: روی دیتابیس production اعمال شد و `prisma migrate status` up-to-date است
- backup تازه دیتابیس و nginx قبل از انتشار در `/opt/oilbar-backups/cms-seo-complete-20261225-220028/`
- `oilbar-web.service`: active بعد از restart
- smoke production: خانه، محصول معتبر، admin login، robots، llms، sitemap و redirectهای canonical بررسی شدند
- status code واقعی ۴۰۴ با `curl` برای هر شش نوع dynamic route و مسیر ناشناخته root تأیید شد
