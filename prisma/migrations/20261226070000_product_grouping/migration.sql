CREATE TYPE "ProductGroupStatus" AS ENUM ('DRAFT', 'APPROVED', 'APPLIED', 'ROLLED_BACK');

CREATE TABLE "ProductGroup" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "mainProductId" TEXT NOT NULL,
  "status" "ProductGroupStatus" NOT NULL DEFAULT 'DRAFT',
  "conflictSummary" JSONB,
  "preview" JSONB,
  "createdVariantIds" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "legacyRedirects" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "ProductGroup_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "ProductGroupMember" (
  "id" TEXT NOT NULL,
  "groupId" TEXT NOT NULL,
  "productId" TEXT NOT NULL,
  "volumeLit" DECIMAL(8,3),
  "role" TEXT NOT NULL DEFAULT 'VARIANT',
  "skuSnapshot" TEXT,
  "barcodeSnapshot" TEXT,
  "stockSnapshot" INTEGER NOT NULL DEFAULT 0,
  "priceSnapshot" DECIMAL(14,2),
  "selected" BOOLEAN NOT NULL DEFAULT true,
  CONSTRAINT "ProductGroupMember_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "ProductGroupMigration" (
  "id" TEXT NOT NULL,
  "groupId" TEXT NOT NULL,
  "action" TEXT NOT NULL,
  "snapshot" JSONB NOT NULL,
  "actorId" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ProductGroupMigration_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "ProductGroupMember_groupId_productId_key" ON "ProductGroupMember"("groupId", "productId");
CREATE INDEX "ProductGroup_status_updatedAt_idx" ON "ProductGroup"("status", "updatedAt");
CREATE INDEX "ProductGroup_mainProductId_idx" ON "ProductGroup"("mainProductId");
CREATE INDEX "ProductGroupMember_productId_idx" ON "ProductGroupMember"("productId");
CREATE INDEX "ProductGroupMigration_groupId_createdAt_idx" ON "ProductGroupMigration"("groupId", "createdAt");
ALTER TABLE "ProductGroup" ADD CONSTRAINT "ProductGroup_mainProductId_fkey" FOREIGN KEY ("mainProductId") REFERENCES "Product"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ProductGroupMember" ADD CONSTRAINT "ProductGroupMember_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "ProductGroup"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ProductGroupMember" ADD CONSTRAINT "ProductGroupMember_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ProductGroupMigration" ADD CONSTRAINT "ProductGroupMigration_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "ProductGroup"("id") ON DELETE CASCADE ON UPDATE CASCADE;
