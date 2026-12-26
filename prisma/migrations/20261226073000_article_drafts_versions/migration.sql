CREATE TABLE "BlogPostDraft" ("id" TEXT NOT NULL, "postId" TEXT NOT NULL, "title" TEXT NOT NULL, "slug" TEXT NOT NULL, "excerpt" TEXT NOT NULL, "content" TEXT NOT NULL, "snapshot" JSONB, "version" INTEGER NOT NULL DEFAULT 1, "autosavedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "BlogPostDraft_pkey" PRIMARY KEY ("id"));
CREATE TABLE "BlogPostVersion" ("id" TEXT NOT NULL, "postId" TEXT NOT NULL, "version" INTEGER NOT NULL, "snapshot" JSONB NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "createdBy" TEXT, CONSTRAINT "BlogPostVersion_pkey" PRIMARY KEY ("id"));
CREATE UNIQUE INDEX "BlogPostDraft_postId_key" ON "BlogPostDraft"("postId");
CREATE INDEX "BlogPostDraft_updatedAt_idx" ON "BlogPostDraft"("updatedAt");
CREATE UNIQUE INDEX "BlogPostVersion_postId_version_key" ON "BlogPostVersion"("postId", "version");
CREATE INDEX "BlogPostVersion_postId_createdAt_idx" ON "BlogPostVersion"("postId", "createdAt");
ALTER TABLE "BlogPostDraft" ADD CONSTRAINT "BlogPostDraft_postId_fkey" FOREIGN KEY ("postId") REFERENCES "BlogPost"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "BlogPostVersion" ADD CONSTRAINT "BlogPostVersion_postId_fkey" FOREIGN KEY ("postId") REFERENCES "BlogPost"("id") ON DELETE CASCADE ON UPDATE CASCADE;
