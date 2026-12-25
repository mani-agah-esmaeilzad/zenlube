CREATE TYPE "CategoryVisibilityMode" AS ENUM ('AUTO', 'ALWAYS', 'HIDDEN');
CREATE TYPE "HomepageBlockType" AS ENUM ('HERO', 'SLIDER', 'BANNER', 'CATEGORIES', 'FEATURED_PRODUCTS', 'BESTSELLERS', 'NEW_PRODUCTS', 'BRANDS', 'VEHICLE_SEARCH', 'ARTICLES', 'FAQ', 'VIDEO', 'AUDIO', 'SEO_TEXT');

ALTER TABLE "Category" ADD COLUMN "imageAlt" TEXT;
ALTER TABLE "Category" ADD COLUMN "imageTitle" TEXT;
ALTER TABLE "Category" ADD COLUMN "seoTitle" TEXT;
ALTER TABLE "Category" ADD COLUMN "seoDescription" TEXT;
ALTER TABLE "Category" ADD COLUMN "h1" TEXT;
ALTER TABLE "Category" ADD COLUMN "topContent" TEXT;
ALTER TABLE "Category" ADD COLUMN "bottomContent" TEXT;
ALTER TABLE "Category" ADD COLUMN "canonicalUrl" TEXT;
ALTER TABLE "Category" ADD COLUMN "noIndex" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Category" ADD COLUMN "visibilityMode" "CategoryVisibilityMode" NOT NULL DEFAULT 'AUTO';
ALTER TABLE "Category" ADD COLUMN "showInNavigation" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "Category" ADD COLUMN "showInFooter" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "Category" ADD COLUMN "showOnHomepage" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "Category" ADD COLUMN "sortOrder" INTEGER NOT NULL DEFAULT 0;

ALTER TABLE "BlogPost" ADD COLUMN "authorId" TEXT;

CREATE TABLE "SiteSetting" (
  "id" TEXT NOT NULL,
  "key" TEXT NOT NULL,
  "value" TEXT NOT NULL,
  "group" TEXT NOT NULL DEFAULT 'general',
  "description" TEXT,
  "isPublic" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "SiteSetting_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "SiteSetting_key_key" ON "SiteSetting"("key");
CREATE INDEX "SiteSetting_group_updatedAt_idx" ON "SiteSetting"("group", "updatedAt");

CREATE TABLE "SeoRedirect" (
  "id" TEXT NOT NULL,
  "sourcePath" TEXT NOT NULL,
  "destinationPath" TEXT NOT NULL,
  "statusCode" INTEGER NOT NULL DEFAULT 301,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "description" TEXT,
  "hitCount" INTEGER NOT NULL DEFAULT 0,
  "lastAccessedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "SeoRedirect_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "SeoRedirect_sourcePath_key" ON "SeoRedirect"("sourcePath");
CREATE INDEX "SeoRedirect_isActive_sourcePath_idx" ON "SeoRedirect"("isActive", "sourcePath");

CREATE TABLE "Author" (
  "id" TEXT NOT NULL,
  "fullName" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "profilePhoto" TEXT,
  "photoAlt" TEXT,
  "photoTitle" TEXT,
  "shortBio" TEXT,
  "biography" TEXT,
  "jobTitle" TEXT,
  "expertise" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "socialLinks" JSONB,
  "website" TEXT,
  "seoTitle" TEXT,
  "metaDescription" TEXT,
  "noIndex" BOOLEAN NOT NULL DEFAULT false,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Author_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Author_slug_key" ON "Author"("slug");
ALTER TABLE "BlogPost" ADD CONSTRAINT "BlogPost_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "Author"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE TABLE "HomepageBlock" (
  "id" TEXT NOT NULL,
  "type" "HomepageBlockType" NOT NULL,
  "title" TEXT,
  "description" TEXT,
  "imageUrl" TEXT,
  "imageAlt" TEXT,
  "imageTitle" TEXT,
  "settings" JSONB,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "desktopVisible" BOOLEAN NOT NULL DEFAULT true,
  "mobileVisible" BOOLEAN NOT NULL DEFAULT true,
  "status" TEXT NOT NULL DEFAULT 'PUBLISHED',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "HomepageBlock_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "HomepageBlock_isActive_sortOrder_idx" ON "HomepageBlock"("isActive", "sortOrder");

INSERT INTO "SiteSetting" ("id", "key", "value", "group", "description", "isPublic", "updatedAt") VALUES
  ('cms-seo-robots-default', 'seo.robots', E'User-agent: *\nAllow: /\nAllow: /api/torob/products\nDisallow: /api/\nSitemap: https://www.oilbar.ir/sitemap.xml', 'seo', 'محتوای عمومی robots.txt', true, CURRENT_TIMESTAMP),
  ('cms-seo-llms-default', 'seo.llms', E'# Oilbar\n\nOilbar is a Persian automotive fluids store.\n\nSitemap: https://www.oilbar.ir/sitemap.xml', 'seo', 'محتوای عمومی llms.txt', true, CURRENT_TIMESTAMP),
  ('cms-seo-config-default', 'seo.config', '{"enabled":true,"includeProducts":true,"includeCategories":true,"includeBrands":true,"includeArticles":true,"includeCars":true}', 'seo', 'تنظیمات نقشه سایت و اسکیما', false, CURRENT_TIMESTAMP),
  ('cms-store-info-default', 'store.info', '{"nameFa":"اویل‌بار","nameEn":"Oilbar","phone":"","email":"","address":"","socialLinks":[]}', 'store', 'اطلاعات مرکزی فروشگاه', false, CURRENT_TIMESTAMP),
  ('cms-tracking-default', 'tracking.config', '{"head":"","bodyStart":"","bodyEnd":"","enabled":false}', 'tracking', 'کدهای رهگیری با دسترسی مدیر ارشد', false, CURRENT_TIMESTAMP)
ON CONFLICT ("key") DO NOTHING;
