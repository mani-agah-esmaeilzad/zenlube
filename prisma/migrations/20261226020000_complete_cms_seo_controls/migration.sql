CREATE TYPE "SchemaPageType" AS ENUM ('HOMEPAGE', 'CATEGORY', 'BRAND', 'PRODUCT', 'ARTICLE', 'VEHICLE', 'STATIC');

CREATE TABLE "SiteSettingVersion" (
  "id" TEXT NOT NULL,
  "settingKey" TEXT NOT NULL,
  "value" TEXT NOT NULL,
  "editorId" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "SiteSettingVersion_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "SiteSettingVersion_settingKey_createdAt_idx" ON "SiteSettingVersion"("settingKey", "createdAt");

CREATE TABLE "TrackingIntegration" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "description" TEXT,
  "type" TEXT NOT NULL,
  "trackingId" TEXT,
  "code" TEXT,
  "location" TEXT NOT NULL DEFAULT 'HEAD',
  "pageTarget" TEXT NOT NULL DEFAULT 'ALL',
  "consentRequired" BOOLEAN NOT NULL DEFAULT true,
  "consentCategory" TEXT NOT NULL DEFAULT 'analytics',
  "isActive" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "TrackingIntegration_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "TrackingIntegration_isActive_location_pageTarget_idx" ON "TrackingIntegration"("isActive", "location", "pageTarget");

CREATE TABLE "SeoSchemaConfig" (
  "id" TEXT NOT NULL,
  "pageType" "SchemaPageType" NOT NULL,
  "isEnabled" BOOLEAN NOT NULL DEFAULT true,
  "settings" JSONB,
  "requiredFieldsHint" TEXT,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "SeoSchemaConfig_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "SeoSchemaConfig_pageType_key" ON "SeoSchemaConfig"("pageType");

CREATE TABLE "SeoPageOverride" (
  "id" TEXT NOT NULL,
  "pageKey" TEXT NOT NULL,
  "pageType" "SchemaPageType" NOT NULL,
  "inherit" BOOLEAN NOT NULL DEFAULT true,
  "isEnabled" BOOLEAN,
  "settings" JSONB,
  "customJson" TEXT,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "SeoPageOverride_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "SeoPageOverride_pageKey_key" ON "SeoPageOverride"("pageKey");
CREATE INDEX "SeoPageOverride_pageType_inherit_idx" ON "SeoPageOverride"("pageType", "inherit");

ALTER TABLE "HomepageBlock" ADD COLUMN "buttonLabel" TEXT;
ALTER TABLE "HomepageBlock" ADD COLUMN "buttonHref" TEXT;
ALTER TABLE "HomepageBlock" ADD COLUMN "selectionMode" TEXT NOT NULL DEFAULT 'MANUAL';
ALTER TABLE "HomepageBlock" ADD COLUMN "displayLimit" INTEGER NOT NULL DEFAULT 8;
ALTER TABLE "HomepageBlock" ADD COLUMN "publishedAt" TIMESTAMP(3);

CREATE TABLE "HomepageBlockRevision" (
  "id" TEXT NOT NULL,
  "blockId" TEXT NOT NULL,
  "snapshot" JSONB NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "editorId" TEXT,
  CONSTRAINT "HomepageBlockRevision_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "HomepageBlockRevision_blockId_createdAt_idx" ON "HomepageBlockRevision"("blockId", "createdAt");

INSERT INTO "SeoSchemaConfig" ("id", "pageType", "isEnabled", "settings", "requiredFieldsHint", "updatedAt") VALUES
  ('schema-homepage-default', 'HOMEPAGE', true, '{"store":true,"website":true,"breadcrumb":true,"faq":true,"video":true,"audio":true}', 'نام فروشگاه، آدرس و اطلاعات تماس از اطلاعات مرکزی فروشگاه خوانده می‌شود.', CURRENT_TIMESTAMP),
  ('schema-category-default', 'CATEGORY', true, '{"collection":true,"itemList":true,"breadcrumb":true,"faq":true,"video":true,"audio":true}', 'نام، H1 و حداقل یک محصول برای فهرست محصولات.', CURRENT_TIMESTAMP),
  ('schema-brand-default', 'BRAND', true, '{"brand":true,"itemList":true,"breadcrumb":true,"faq":true,"video":true}', 'نام برند و محصولات مرتبط.', CURRENT_TIMESTAMP),
  ('schema-product-default', 'PRODUCT', true, '{"product":true,"offer":true,"shipping":true,"returnPolicy":true,"breadcrumb":true,"faq":true,"video":true,"audio":true}', 'نام، تصویر، قیمت و وضعیت موجودی محصول.', CURRENT_TIMESTAMP),
  ('schema-article-default', 'ARTICLE', true, '{"article":true,"author":true,"breadcrumb":true,"faq":true,"video":true,"audio":true}', 'عنوان، نویسنده و تاریخ مقاله.', CURRENT_TIMESTAMP),
  ('schema-vehicle-default', 'VEHICLE', true, '{"vehicle":true,"itemList":true,"breadcrumb":true,"faq":true,"video":true}', 'برند، مدل و مشخصات خودرو.', CURRENT_TIMESTAMP),
  ('schema-static-default', 'STATIC', true, '{"breadcrumb":true,"faq":true,"video":true,"audio":true}', 'عنوان صفحه و breadcrumb.', CURRENT_TIMESTAMP)
ON CONFLICT ("pageType") DO NOTHING;

INSERT INTO "SiteSetting" ("id", "key", "value", "group", "description", "isPublic", "updatedAt") VALUES
  ('cms-seo-schema-config', 'seo.schema.config', '{"enabled":true,"shippingCountry":"IR","returnDays":7}', 'seo', 'کنترل مرکزی اسکیماهای ساختاریافته', false, CURRENT_TIMESTAMP),
  ('cms-seo-sitemap-regeneration', 'seo.sitemap.regeneratedAt', '', 'seo', 'زمان بازسازی دستی sitemap', false, CURRENT_TIMESTAMP),
  ('cms-404-config', 'error.404.config', '{"title":"صفحه موردنظر پیدا نشد","description":"ممکن است آدرس صفحه تغییر کرده باشد یا محتوای موردنظر دیگر در فروشگاه فعال نباشد.","buttonLabel":"بازگشت به فروشگاه","buttonHref":"/products","showSearch":true,"showCategories":true,"showProducts":true}', 'content', 'تنظیمات صفحه 404', false, CURRENT_TIMESTAMP)
ON CONFLICT ("key") DO NOTHING;
