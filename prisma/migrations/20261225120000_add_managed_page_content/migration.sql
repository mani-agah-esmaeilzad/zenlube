CREATE TYPE "ManagedPageMediaType" AS ENUM ('VIDEO', 'AUDIO');

CREATE TABLE "ManagedPage" (
  "id" TEXT NOT NULL,
  "pageKey" TEXT NOT NULL,
  "title" TEXT,
  "description" TEXT,
  "h1" TEXT,
  "slug" TEXT,
  "shareImageUrl" TEXT,
  "canonicalUrl" TEXT,
  "noIndex" BOOLEAN NOT NULL DEFAULT false,
  "topContent" TEXT,
  "bottomContent" TEXT,
  "faqEnabled" BOOLEAN NOT NULL DEFAULT true,
  "videoEnabled" BOOLEAN NOT NULL DEFAULT true,
  "audioEnabled" BOOLEAN NOT NULL DEFAULT true,
  "contentUpdatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "ManagedPage_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ManagedPageFaq" (
  "id" TEXT NOT NULL,
  "pageId" TEXT NOT NULL,
  "question" TEXT NOT NULL,
  "answer" TEXT NOT NULL,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "isVisible" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "ManagedPageFaq_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ManagedPageMedia" (
  "id" TEXT NOT NULL,
  "pageId" TEXT NOT NULL,
  "type" "ManagedPageMediaType" NOT NULL,
  "sourceUrl" TEXT,
  "fileUrl" TEXT,
  "coverUrl" TEXT,
  "title" TEXT NOT NULL,
  "description" TEXT,
  "durationSeconds" INTEGER,
  "transcript" TEXT,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "isVisible" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "ManagedPageMedia_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ManagedPage_pageKey_key" ON "ManagedPage"("pageKey");
CREATE INDEX "ManagedPage_noIndex_idx" ON "ManagedPage"("noIndex");
CREATE INDEX "ManagedPage_updatedAt_idx" ON "ManagedPage"("updatedAt");
CREATE INDEX "ManagedPageFaq_pageId_sortOrder_idx" ON "ManagedPageFaq"("pageId", "sortOrder");
CREATE INDEX "ManagedPageMedia_pageId_type_sortOrder_idx" ON "ManagedPageMedia"("pageId", "type", "sortOrder");

ALTER TABLE "ManagedPageFaq"
  ADD CONSTRAINT "ManagedPageFaq_pageId_fkey"
  FOREIGN KEY ("pageId") REFERENCES "ManagedPage"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ManagedPageMedia"
  ADD CONSTRAINT "ManagedPageMedia_pageId_fkey"
  FOREIGN KEY ("pageId") REFERENCES "ManagedPage"("id") ON DELETE CASCADE ON UPDATE CASCADE;
