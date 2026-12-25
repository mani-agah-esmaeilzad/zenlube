-- Phase 2 catalog/CMS capabilities. All additions are nullable/defaulted so existing data remains intact.
DO $$ BEGIN CREATE TYPE "ModerationStatus" AS ENUM ('PENDING','APPROVED','REJECTED','HIDDEN'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE "AttributeFieldType" AS ENUM ('TEXT','NUMBER','SELECT','MULTI_SELECT','BOOLEAN','MEASUREMENT','JSON'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE "RecommendationMode" AS ENUM ('AUTOMATIC','MANUAL','COMBINED'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE "PolicyScope" AS ENUM ('GLOBAL','CATEGORY','PRODUCT'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

ALTER TABLE "Category" ADD COLUMN IF NOT EXISTS "parentId" TEXT;
ALTER TABLE "Category" ADD COLUMN IF NOT EXISTS "guideTable" JSONB;
ALTER TABLE "Category" ADD COLUMN IF NOT EXISTS "relatedArticleIds" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];
ALTER TABLE "Category" ADD COLUMN IF NOT EXISTS "sectionSettings" JSONB;
ALTER TABLE "Brand" ADD COLUMN IF NOT EXISTS "imageAlt" TEXT;
ALTER TABLE "Brand" ADD COLUMN IF NOT EXISTS "imageTitle" TEXT;
ALTER TABLE "Brand" ADD COLUMN IF NOT EXISTS "nameEn" TEXT;
ALTER TABLE "Brand" ADD COLUMN IF NOT EXISTS "countryOfOrigin" TEXT;
ALTER TABLE "Brand" ADD COLUMN IF NOT EXISTS "manufacturerInfo" TEXT;
ALTER TABLE "Brand" ADD COLUMN IF NOT EXISTS "topContent" TEXT;
ALTER TABLE "Brand" ADD COLUMN IF NOT EXISTS "bottomContent" TEXT;
ALTER TABLE "Brand" ADD COLUMN IF NOT EXISTS "representationCertificates" JSONB;
ALTER TABLE "Brand" ADD COLUMN IF NOT EXISTS "certificateDescription" TEXT;
ALTER TABLE "Brand" ADD COLUMN IF NOT EXISTS "relatedArticleIds" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];
ALTER TABLE "Brand" ADD COLUMN IF NOT EXISTS "faqItems" JSONB;
ALTER TABLE "Brand" ADD COLUMN IF NOT EXISTS "seoTitle" TEXT;
ALTER TABLE "Brand" ADD COLUMN IF NOT EXISTS "seoDescription" TEXT;
ALTER TABLE "Brand" ADD COLUMN IF NOT EXISTS "h1" TEXT;
ALTER TABLE "Brand" ADD COLUMN IF NOT EXISTS "canonicalUrl" TEXT;
ALTER TABLE "Brand" ADD COLUMN IF NOT EXISTS "noIndex" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Brand" ADD COLUMN IF NOT EXISTS "sectionSettings" JSONB;
ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "informationSourceName" TEXT;
ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "informationSourceUrl" TEXT;
ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "informationSourceDocument" TEXT;
ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "manufacturerReference" TEXT;
ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "meaningfulContentUpdatedAt" TIMESTAMP(3);
ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "manuallyVerifiedAt" TIMESTAMP(3);
ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "showSource" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "contentSections" JSONB;
ALTER TABLE "Car" ADD COLUMN IF NOT EXISTS "imageAlt" TEXT;
ALTER TABLE "Car" ADD COLUMN IF NOT EXISTS "imageTitle" TEXT;
ALTER TABLE "Car" ADD COLUMN IF NOT EXISTS "seoTitle" TEXT;
ALTER TABLE "Car" ADD COLUMN IF NOT EXISTS "seoDescription" TEXT;
ALTER TABLE "Car" ADD COLUMN IF NOT EXISTS "h1" TEXT;
ALTER TABLE "Car" ADD COLUMN IF NOT EXISTS "canonicalUrl" TEXT;
ALTER TABLE "Car" ADD COLUMN IF NOT EXISTS "noIndex" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Car" ADD COLUMN IF NOT EXISTS "topContent" TEXT;
ALTER TABLE "Car" ADD COLUMN IF NOT EXISTS "bottomContent" TEXT;
ALTER TABLE "Car" ADD COLUMN IF NOT EXISTS "technicalSource" TEXT;
ALTER TABLE "Car" ADD COLUMN IF NOT EXISTS "technicalSpecs" JSONB;
ALTER TABLE "Car" ADD COLUMN IF NOT EXISTS "faqItems" JSONB;
ALTER TABLE "Car" ADD COLUMN IF NOT EXISTS "customSchemaJson" TEXT;
ALTER TABLE "Car" ADD COLUMN IF NOT EXISTS "previousSlugs" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];
ALTER TABLE "ProductCar" ADD COLUMN IF NOT EXISTS "viscosityOverride" TEXT;
ALTER TABLE "ProductCar" ADD COLUMN IF NOT EXISTS "requirements" JSONB;
ALTER TABLE "ProductCar" ADD COLUMN IF NOT EXISTS "sourceName" TEXT;
ALTER TABLE "ProductCar" ADD COLUMN IF NOT EXISTS "sourceUrl" TEXT;
ALTER TABLE "ProductCar" ADD COLUMN IF NOT EXISTS "yearFrom" INTEGER;
ALTER TABLE "ProductCar" ADD COLUMN IF NOT EXISTS "yearTo" INTEGER;
ALTER TABLE "ProductCar" ADD COLUMN IF NOT EXISTS "engineCode" TEXT;
ALTER TABLE "ProductCar" ADD COLUMN IF NOT EXISTS "isVerified" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "ProductQuestion" ADD COLUMN IF NOT EXISTS "customerAnswers" JSONB;
ALTER TABLE "ProductQuestion" ADD COLUMN IF NOT EXISTS "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE "ProductReview" ADD COLUMN IF NOT EXISTS "status" "ModerationStatus" NOT NULL DEFAULT 'PENDING';
ALTER TABLE "ProductReview" ADD COLUMN IF NOT EXISTS "adminResponse" TEXT;
ALTER TABLE "ProductReview" ADD COLUMN IF NOT EXISTS "respondedAt" TIMESTAMP(3);
ALTER TABLE "ProductReview" ADD COLUMN IF NOT EXISTS "helpfulVotes" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "ProductReview" ADD COLUMN IF NOT EXISTS "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE "BlogPost" ADD COLUMN IF NOT EXISTS "authorBoxEnabled" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "BlogPost" ADD COLUMN IF NOT EXISTS "featureSettings" JSONB;
ALTER TABLE "BlogPost" ADD COLUMN IF NOT EXISTS "meaningfulUpdatedAt" TIMESTAMP(3);
ALTER TABLE "BlogPost" ADD COLUMN IF NOT EXISTS "editorVersion" INTEGER NOT NULL DEFAULT 1;
ALTER TABLE "CartItem" ADD COLUMN IF NOT EXISTS "variantId" TEXT;
ALTER TABLE "OrderItem" ADD COLUMN IF NOT EXISTS "variantId" TEXT;

CREATE TABLE IF NOT EXISTS "ProductVariant" (
  "id" TEXT NOT NULL, "productId" TEXT NOT NULL, "title" TEXT NOT NULL, "sku" TEXT,
  "barcode" TEXT, "gtin" TEXT, "mpn" TEXT, "volumeLit" DECIMAL(8,3),
  "regularPrice" DECIMAL(14,2), "discountedPrice" DECIMAL(14,2), "stock" INTEGER NOT NULL DEFAULT 0,
  "weightGrams" INTEGER, "imageUrls" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[], "isActive" BOOLEAN NOT NULL DEFAULT true,
  "displayOrder" INTEGER NOT NULL DEFAULT 0, "isDefault" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "ProductVariant_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "ProductVariant_sku_key" ON "ProductVariant"("sku");
CREATE INDEX IF NOT EXISTS "ProductVariant_productId_isActive_displayOrder_idx" ON "ProductVariant"("productId","isActive","displayOrder");
ALTER TABLE "ProductVariant" ADD CONSTRAINT "ProductVariant_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE IF NOT EXISTS "ProductAttributeDefinition" (
  "id" TEXT NOT NULL, "name" TEXT NOT NULL, "slug" TEXT NOT NULL, "fieldType" "AttributeFieldType" NOT NULL,
  "unit" TEXT, "categoryIds" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[], "isRequired" BOOLEAN NOT NULL DEFAULT false,
  "isFilterable" BOOLEAN NOT NULL DEFAULT false, "isComparable" BOOLEAN NOT NULL DEFAULT false,
  "isVisible" BOOLEAN NOT NULL DEFAULT true, "displayOrder" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "ProductAttributeDefinition_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "ProductAttributeDefinition_slug_key" ON "ProductAttributeDefinition"("slug");
CREATE TABLE IF NOT EXISTS "ProductAttributeOption" (
  "id" TEXT NOT NULL, "definitionId" TEXT NOT NULL, "label" TEXT NOT NULL, "normalized" TEXT NOT NULL,
  "displayOrder" INTEGER NOT NULL DEFAULT 0, CONSTRAINT "ProductAttributeOption_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "ProductAttributeOption_definitionId_normalized_key" ON "ProductAttributeOption"("definitionId","normalized");
CREATE TABLE IF NOT EXISTS "ProductAttributeValue" (
  "id" TEXT NOT NULL, "definitionId" TEXT NOT NULL, "productId" TEXT, "variantId" TEXT,
  "valueText" TEXT, "valueNumber" DECIMAL(14,4), "valueBoolean" BOOLEAN, "valueJson" JSONB, "optionId" TEXT,
  CONSTRAINT "ProductAttributeValue_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "ProductAttributeValue_definitionId_productId_variantId_idx" ON "ProductAttributeValue"("definitionId","productId","variantId");
ALTER TABLE "ProductAttributeOption" ADD CONSTRAINT "ProductAttributeOption_definitionId_fkey" FOREIGN KEY ("definitionId") REFERENCES "ProductAttributeDefinition"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ProductAttributeValue" ADD CONSTRAINT "ProductAttributeValue_definitionId_fkey" FOREIGN KEY ("definitionId") REFERENCES "ProductAttributeDefinition"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ProductAttributeValue" ADD CONSTRAINT "ProductAttributeValue_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ProductAttributeValue" ADD CONSTRAINT "ProductAttributeValue_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "ProductVariant"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ProductAttributeValue" ADD CONSTRAINT "ProductAttributeValue_optionId_fkey" FOREIGN KEY ("optionId") REFERENCES "ProductAttributeOption"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE TABLE IF NOT EXISTS "VariantRedirect" (
  "id" TEXT NOT NULL, "variantId" TEXT NOT NULL, "oldPath" TEXT NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "VariantRedirect_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "VariantRedirect_oldPath_key" ON "VariantRedirect"("oldPath");
ALTER TABLE "VariantRedirect" ADD CONSTRAINT "VariantRedirect_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "ProductVariant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE IF NOT EXISTS "ProductRecommendationRule" (
  "id" TEXT NOT NULL, "name" TEXT NOT NULL, "mode" "RecommendationMode" NOT NULL DEFAULT 'AUTOMATIC', "conditions" JSONB NOT NULL,
  "weight" INTEGER NOT NULL DEFAULT 1, "priority" INTEGER NOT NULL DEFAULT 0, "maxItems" INTEGER NOT NULL DEFAULT 6,
  "isActive" BOOLEAN NOT NULL DEFAULT true, "sectionTitle" TEXT, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "ProductRecommendationRule_pkey" PRIMARY KEY ("id")
);
CREATE TABLE IF NOT EXISTS "ProductRecommendation" (
  "id" TEXT NOT NULL, "sourceId" TEXT NOT NULL, "targetId" TEXT NOT NULL, "ruleId" TEXT, "reason" TEXT,
  "sortOrder" INTEGER NOT NULL DEFAULT 0, "isActive" BOOLEAN NOT NULL DEFAULT true, CONSTRAINT "ProductRecommendation_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "ProductRecommendation_sourceId_targetId_key" ON "ProductRecommendation"("sourceId","targetId");
CREATE INDEX IF NOT EXISTS "ProductRecommendation_sourceId_isActive_sortOrder_idx" ON "ProductRecommendation"("sourceId","isActive","sortOrder");
ALTER TABLE "ProductRecommendation" ADD CONSTRAINT "ProductRecommendation_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ProductRecommendation" ADD CONSTRAINT "ProductRecommendation_targetId_fkey" FOREIGN KEY ("targetId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE IF NOT EXISTS "MediaAsset" (
  "id" TEXT NOT NULL, "url" TEXT NOT NULL, "originalUrl" TEXT, "fileName" TEXT NOT NULL, "mimeType" TEXT NOT NULL,
  "sizeBytes" INTEGER NOT NULL, "width" INTEGER, "height" INTEGER, "alt" TEXT, "title" TEXT,
  "optimizationStatus" TEXT NOT NULL DEFAULT 'PENDING', "optimizationQuality" INTEGER DEFAULT 82, "variants" JSONB,
  "usageCount" INTEGER NOT NULL DEFAULT 0, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL, "productId" TEXT,
  CONSTRAINT "MediaAsset_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "MediaAsset_url_key" ON "MediaAsset"("url");
CREATE INDEX IF NOT EXISTS "MediaAsset_mimeType_createdAt_idx" ON "MediaAsset"("mimeType","createdAt");
CREATE INDEX IF NOT EXISTS "MediaAsset_optimizationStatus_idx" ON "MediaAsset"("optimizationStatus");
ALTER TABLE "MediaAsset" ADD CONSTRAINT "MediaAsset_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE TABLE IF NOT EXISTS "StorePolicy" (
  "id" TEXT NOT NULL, "scope" "PolicyScope" NOT NULL DEFAULT 'GLOBAL', "key" TEXT NOT NULL, "title" TEXT NOT NULL,
  "content" TEXT NOT NULL, "settings" JSONB, "categoryId" TEXT, "productId" TEXT, "isVisible" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "StorePolicy_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "StorePolicy_scope_key_categoryId_productId_key" ON "StorePolicy"("scope","key","categoryId","productId");
CREATE INDEX IF NOT EXISTS "StorePolicy_scope_isVisible_idx" ON "StorePolicy"("scope","isVisible");
ALTER TABLE "StorePolicy" ADD CONSTRAINT "StorePolicy_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "StorePolicy" ADD CONSTRAINT "StorePolicy_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE IF NOT EXISTS "ArticleFeatureSetting" (
  "id" TEXT NOT NULL DEFAULT 'default', "isEnabled" BOOLEAN NOT NULL DEFAULT true, "tocEnabled" BOOLEAN NOT NULL DEFAULT true,
  "tocMinHeadings" INTEGER NOT NULL DEFAULT 2, "tocLevels" INTEGER[] NOT NULL DEFAULT ARRAY[2,3], "readingTimeEnabled" BOOLEAN NOT NULL DEFAULT true,
  "readingSpeedWpm" INTEGER NOT NULL DEFAULT 220, "publishedDateVisible" BOOLEAN NOT NULL DEFAULT true, "updatedDateVisible" BOOLEAN NOT NULL DEFAULT true,
  "progressEnabled" BOOLEAN NOT NULL DEFAULT true, "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "ArticleFeatureSetting_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "CartItem" ADD CONSTRAINT "CartItem_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "ProductVariant"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "ProductVariant"("id") ON DELETE SET NULL ON UPDATE CASCADE;
CREATE UNIQUE INDEX IF NOT EXISTS "CartItem_cartId_productId_variantId_key" ON "CartItem"("cartId","productId","variantId");
