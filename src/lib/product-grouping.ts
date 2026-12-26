export type GroupCandidate = { id: string; name: string; slug: string; sku?: string | null; barcode?: string | null; stock: number; price: number; packagingSizeLit?: number | null };

export function buildProductGroupPreview(main: GroupCandidate, members: GroupCandidate[]) {
  const all = [main, ...members];
  const conflicts: string[] = [];
  const seenSku = new Map<string, string>();
  const seenBarcode = new Map<string, string>();
  for (const product of all) {
    if (product.sku) {
      const previous = seenSku.get(product.sku);
      if (previous && previous !== product.id) conflicts.push(`SKU تکراری: ${product.sku}`);
      seenSku.set(product.sku, product.id);
    }
    if (product.barcode) {
      const previous = seenBarcode.get(product.barcode);
      if (previous && previous !== product.id) conflicts.push(`بارکد تکراری: ${product.barcode}`);
      seenBarcode.set(product.barcode, product.id);
    }
  }
  return {
    conflicts: [...new Set(conflicts)],
    canApply: conflicts.length === 0 && members.length > 0,
    main: { id: main.id, name: main.name, slug: main.slug },
    members: members.map((product) => ({ id: product.id, name: product.name, slug: product.slug, volumeLit: product.packagingSizeLit ?? null, sku: product.sku ?? null, barcode: product.barcode ?? null, stock: product.stock, price: product.price })),
  };
}
