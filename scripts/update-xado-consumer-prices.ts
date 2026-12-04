import { Prisma, PrismaClient } from "../src/generated/prisma";

/**
 * Apply the consumer-price column from the XADO imported-price list dated
 * 1405-08-08. PDF figures are in millions of toman; Oilbar stores rial.
 *
 * Safe by default: without --apply this only prints a dry run. Products not
 * present in the price list (or listed with a dash) are deliberately omitted.
 */
const PRICE_RIAL_BY_SLUG: Record<string, number> = {
  "xado-vita-flush-250ml": 27_500_000,
  "xado-total-flush-motor-cleaner-250ml": 39_000_000,
  "xado-red-fuel-system-cleaner-250ml": 32_000_000,
  "xado-atomex-energy-drive-250ml": 37_500_000,
  "xado-verylube-octane-booster-250ml": 19_500_000,
  "xado-octane-booster-f8-250ml": 38_500_000,
  "xado-atomex-multi-cleaner-250ml": 43_500_000,
  "xado-verylube-5-in-1-fuel-treatment-250ml": 28_500_000,
  "xado-maxi-flush-fuel-cleaner-250ml": 23_500_000,
  "xado-catalyst-cleaner-250ml": 27_500_000,
  "xado-amc-maximum-engine-225ml": 129_000_000,
  "xado-amc-new-car-225ml": 84_000_000,
  "xado-amc-suv-360ml": 178_000_000,
  "xado-amc-tuning-engine-225ml": 53_000_000,
  "xado-amc-manual-transmission-30ml": 87_000_000,
  "xado-amc-automatic-transmission-30ml": 89_000_000,
  "xado-ex120-automatic-transmission-8ml": 47_500_000,
  "xado-ex120-power-steering-8ml": 45_500_000,
  "xado-injector-cleaner-syringe-8ml": 45_500_000,
  "xado-turbo-treatment-125ml": 19_500_000,
  "xado-verylube-manual-transmission-spray-150ml": 21_500_000,
  "xado-verylube-auto-transmission-spray-150ml": 21_500_000,
  "xado-brake-caliper-grease-10ml": 5_500_000,
};

const prisma = new PrismaClient();

async function main() {
  const apply = process.argv.includes("--apply");
  const products = await prisma.product.findMany({
    where: {
      brand: { slug: "xado" },
      slug: { in: Object.keys(PRICE_RIAL_BY_SLUG) },
    },
    select: { id: true, slug: true, name: true, price: true },
    orderBy: { slug: "asc" },
  });

  const foundSlugs = new Set(products.map((product) => product.slug));
  const missing = Object.keys(PRICE_RIAL_BY_SLUG).filter(
    (slug) => !foundSlugs.has(slug),
  );

  console.log(`Mode: ${apply ? "APPLY" : "DRY RUN"}`);
  console.log(`Existing exact matches: ${products.length}`);
  for (const product of products) {
    const priceRial = PRICE_RIAL_BY_SLUG[product.slug];
    console.log(
      `${product.slug}\t${product.price.toFixed(0)} -> ${priceRial.toString()} rial\t${product.name}`,
    );
  }
  if (missing.length) {
    console.log(`Not found (left untouched): ${missing.join(", ")}`);
  }

  if (!apply) {
    console.log("Dry run only. Pass --apply to write these exact price changes.");
    return;
  }

  const updated = await prisma.$transaction(async (tx) => {
    const results = [];
    for (const product of products) {
      const priceRial = PRICE_RIAL_BY_SLUG[product.slug];
      results.push(
        await tx.product.update({
          where: { id: product.id },
          data: { price: new Prisma.Decimal(priceRial) },
          select: { slug: true, name: true, price: true },
        }),
      );
    }
    return results;
  });

  console.log(`Updated ${updated.length} existing products.`);
  for (const product of updated) {
    console.log(`${product.slug}\t${product.price.toFixed(0)} rial`);
  }
}

main()
  .catch((error) => {
    console.error("XADO price update failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
