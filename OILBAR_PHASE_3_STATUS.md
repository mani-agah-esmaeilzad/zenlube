# وضعیت فاز سوم Oilbar — نیازمندی‌های ۴۴ تا ۵۲

این سند وضعیت واقعی پیاده‌سازی فاز سوم را جدا از QA جامع کل پروژه ثبت می‌کند. «تکمیل» فقط پس از عبور TypeScript، تست خودکار، build و استقرار تأیید می‌شود.

| نیازمندی | دیتابیس | Backend/API | پنل مدیریت RTL | Storefront | تست | استقرار |
|---|---|---|---|---|---|---|
| ۴۴ روابط مقالات و محصولات | مدل ContentRelation و migration آماده | resolver امن با حذف موارد تکراری/نامعتبر | فرم ثبت رابطه در ابزارهای فاز۳ | بخش محتوای مرتبط در صفحه محصول | تست نرمال‌سازی/منطق پایه | در انتظار migration و smoke |
| ۴۵ فروش عمده | WholesalePage/WholesaleRequest | POST امن، honeypot و rate-limit | ویرایش صفحه و مشاهده لیدها | `/wholesale` | تست فرم/اعتبارسنجی پایه | در انتظار migration و smoke |
| ۴۶ شعب | مدل Branch | خواندن فقط شعبه منتشرشده | فرم شعب و انتشار | `/branches/[slug]` با مسیریابی اختیاری | تست وضعیت انتشار | در انتظار migration و smoke |
| ۴۷ صفحات اطلاعاتی | از مدل‌های فعلی و صفحات اختصاصی استفاده می‌شود | فرم تماس و ثبت ContactMessage | مشاهده پیام‌ها در پنل فاز۳ | about/contact/shipping/returns/privacy | تست ارسال فرم | در انتظار migration و smoke |
| ۴۸ تماس شناور | FloatingContactSetting | خروجی امن `tel`/WhatsApp/Telegram | تنظیم کانال‌ها و روشن/خاموش | دکمه شناور فقط با تنظیم فعال | smoke رندر | در انتظار migration و smoke |
| ۴۹ جستجو | SearchSynonym/SearchRedirect/SearchEvent | `/api/search` با نرمال‌سازی فارسی | ثبت مترادف | خروجی محصول/برند/خودرو | phase3.test | در انتظار migration و smoke |
| ۵۰ محاسبه روغن | OilCalculatorSetting | فقط خودرو و داده تأییدشده | فعال‌سازی ابزار | `/oil-calculator` و پیشنهاد موجودی | phase3.test | در انتظار migration و smoke |
| ۵۱ یادآوری روغن | OilReminder | ثبت opt-in؛ ارسال SMS پیش‌فرض خاموش | وضعیت در پنل | `/oil-reminder` | schedule/validation tests | در انتظار migration و smoke |
| ۵۲ مقایسه محصول | استفاده از مدل‌های موجود | alias `/compare` | صفحه مقایسه موجود در کاتالوگ | `/compare` و `/products/compare` | تست regression موجود | در انتظار migration و smoke |

## مسیرهای مدیریتی

پنل `/admin?tab=phase3` شامل فرم فروش عمده، شعب، روابط محتوا، مترادف جستجو، تماس شناور، تنظیم ابزار محاسبه و فهرست پیام‌های تماس است. سیاست SMS یادآوری تا زمان فعال‌سازی صریح مدیر، هرگز پیامک ارسال نمی‌کند.

## کارهای باقی‌مانده پیش از اعلام تکمیل

۱. اجرای migration فاز۳ روی محیط staging/production با backup جدید.
۲. اجرای `npm test`، `npm run lint`، `npx tsc --noEmit` و `npm run build`.
۳. smoke تست صفحات جدید، پنل RTL، موبایل و بررسی لاگ سرویس.
۴. تکمیل کنترل‌های مدیریتی وضعیت لیدها/یادآوری‌ها و پیش‌نمایش‌های تکمیلی در صورت مشاهده ایراد در تست مرورگر.
