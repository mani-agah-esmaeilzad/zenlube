CREATE TABLE IF NOT EXISTS "ProductFilterConfig" (
  "id" TEXT NOT NULL, "categoryId" TEXT, "key" TEXT NOT NULL, "title" TEXT NOT NULL,
  "fieldType" TEXT NOT NULL DEFAULT 'MULTI_SELECT', "values" JSONB, "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "isVisible" BOOLEAN NOT NULL DEFAULT true, "noIndex" BOOLEAN NOT NULL DEFAULT true, "canonicalTemplate" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "ProductFilterConfig_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "ProductFilterConfig_categoryId_key_key" ON "ProductFilterConfig"("categoryId","key");
CREATE INDEX IF NOT EXISTS "ProductFilterConfig_categoryId_isVisible_sortOrder_idx" ON "ProductFilterConfig"("categoryId","isVisible","sortOrder");
ALTER TABLE "ProductFilterConfig" ADD CONSTRAINT "ProductFilterConfig_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE CASCADE ON UPDATE CASCADE;
CREATE TABLE IF NOT EXISTS "ProductFilterLanding" (
  "id" TEXT NOT NULL, "categoryId" TEXT, "slug" TEXT NOT NULL, "title" TEXT NOT NULL, "description" TEXT,
  "params" JSONB NOT NULL, "canonicalUrl" TEXT, "noIndex" BOOLEAN NOT NULL DEFAULT true, "isPublished" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "ProductFilterLanding_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "ProductFilterLanding_slug_key" ON "ProductFilterLanding"("slug");
CREATE INDEX IF NOT EXISTS "ProductFilterLanding_categoryId_isPublished_idx" ON "ProductFilterLanding"("categoryId","isPublished");
ALTER TABLE "ProductFilterLanding" ADD CONSTRAINT "ProductFilterLanding_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE SET NULL ON UPDATE CASCADE;
