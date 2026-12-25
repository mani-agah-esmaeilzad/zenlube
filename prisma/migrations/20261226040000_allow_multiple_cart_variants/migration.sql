-- A cart may contain more than one volume variant of the same product.
-- Preserve one un-variant line while allowing independent variant lines.
DROP INDEX IF EXISTS "CartItem_cartId_productId_key";
CREATE UNIQUE INDEX IF NOT EXISTS "CartItem_cartId_productId_no_variant_key"
  ON "CartItem"("cartId", "productId") WHERE "variantId" IS NULL;
CREATE UNIQUE INDEX IF NOT EXISTS "CartItem_cartId_productId_variant_key"
  ON "CartItem"("cartId", "productId", "variantId") WHERE "variantId" IS NOT NULL;
