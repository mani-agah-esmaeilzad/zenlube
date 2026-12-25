-- Make every existing public route available in the page-content editor.
-- The insert is idempotent so it is safe on repeated deployments.
INSERT INTO "ManagedPage" ("id", "pageKey", "createdAt", "updatedAt")
SELECT substring(md5('managed:' || route), 1, 25), route, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM (VALUES
  ('/'), ('/products'), ('/categories'), ('/brands'), ('/cars'), ('/blog'),
  ('/fuel-system-revival'), ('/support'), ('/policy'), ('/terms')
) AS defaults(route)
ON CONFLICT ("pageKey") DO NOTHING;

INSERT INTO "ManagedPage" ("id", "pageKey", "createdAt", "updatedAt")
SELECT substring(md5('managed:/products/' || "slug"), 1, 25), '/products/' || "slug", CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM "Product"
ON CONFLICT ("pageKey") DO NOTHING;

INSERT INTO "ManagedPage" ("id", "pageKey", "createdAt", "updatedAt")
SELECT substring(md5('managed:/categories/' || "slug"), 1, 25), '/categories/' || "slug", CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM "Category"
ON CONFLICT ("pageKey") DO NOTHING;

INSERT INTO "ManagedPage" ("id", "pageKey", "createdAt", "updatedAt")
SELECT substring(md5('managed:/brands/' || "slug"), 1, 25), '/brands/' || "slug", CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM "Brand"
ON CONFLICT ("pageKey") DO NOTHING;

INSERT INTO "ManagedPage" ("id", "pageKey", "createdAt", "updatedAt")
SELECT substring(md5('managed:/cars/' || "slug"), 1, 25), '/cars/' || "slug", CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM "Car"
WHERE "isActive" = TRUE
ON CONFLICT ("pageKey") DO NOTHING;

INSERT INTO "ManagedPage" ("id", "pageKey", "createdAt", "updatedAt")
SELECT substring(md5('managed:/blog/' || "slug"), 1, 25), '/blog/' || "slug", CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM "BlogPost"
WHERE "status" = 'PUBLISHED'
ON CONFLICT ("pageKey") DO NOTHING;
