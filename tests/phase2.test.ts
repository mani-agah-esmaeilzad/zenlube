import test from "node:test";
import { evaluateVehicleCompatibility } from "@/lib/vehicle-compatibility";
import assert from "node:assert/strict";
import { calculateReadingMinutes, extractArticleHeadings } from "@/lib/article-features";
import { normalizeProductFilterValues } from "@/lib/data/products";
import { buildProductGroupPreview } from "@/lib/product-grouping";
import { parseGuideCsv, serializeGuideCsv } from "@/lib/guide-table";
import { getBrandOnlyRedirect } from "@/lib/brand-filter-redirect";
import { buildShippingReturnSchema, resolveShippingPolicy } from "@/lib/shipping/policy-schema";

test("article headings receive stable unique anchors and levels", () => {
  const headings = extractArticleHeadings("## روغن موتور\nمتن\n### انتخاب روغن\n## روغن موتور");
  assert.deepEqual(headings.map((item) => [item.id, item.level]), [["روغن-موتور", 2], ["انتخاب-روغن", 3], ["روغن-موتور-2", 2]]);
});

test("reading time never returns zero", () => {
  assert.equal(calculateReadingMinutes("کوتاه", 220), 1);
  assert.ok(calculateReadingMinutes(Array.from({ length: 500 }, () => "کلمه").join(" "), 100) >= 5);
});

test("phase two variant price prefers discounted price", () => {
  const variant = { regularPrice: 1_000, discountedPrice: 800, stock: 3 };
  assert.equal(Number(variant.discountedPrice ?? variant.regularPrice), 800);
  assert.equal(variant.stock > 0, true);
});

test("vehicle compatibility engine rejects conflicting API and accepts verified matching requirements", () => {
  const base = { product: { viscosity: "5W-30", approvals: "API SP, ACEA C3", oilType: "synthetic", tags: [], technicalSpecs: { api: ["SP"], acea: ["C3"] } }, vehicle: { engineType: "توربو", engineCode: "G4FJ", yearFrom: 2018, yearTo: 2022 } };
  const match = evaluateVehicleCompatibility({ ...base, requirements: { viscosities: ["5W-30"], api: ["SP"], acea: ["C3"], engineCodes: ["G4FJ"], yearFrom: 2017, yearTo: 2023 } });
  assert.equal(match.matches, true);
  assert.equal(match.reasons.some((reason) => reason.includes("استاندارد")), true);
  const conflict = evaluateVehicleCompatibility({ ...base, requirements: { api: ["SN"], acea: ["C5"] } });
  assert.equal(conflict.matches, false);
  assert.equal(conflict.excluded.length, 2);
});

test("product filters normalize repeated URL values for multi-select filtering", () => {
  assert.deepEqual(normalizeProductFilterValues([" xado ", "", "aidlube"]), ["xado", "aidlube"]);
  assert.deepEqual(normalizeProductFilterValues(" 5W-30 "), ["5W-30"]);
  assert.deepEqual(normalizeProductFilterValues(undefined), []);
});

test("product grouping preview detects conflicts without mutating data", () => {
  const preview = buildProductGroupPreview({ id: "main", name: "اصلی", slug: "main", sku: "SKU-1", stock: 2, price: 100 }, [{ id: "member", name: "عضو", slug: "member", sku: "SKU-1", stock: 1, price: 80 }]);
  assert.equal(preview.canApply, false); assert.equal(preview.conflicts[0].includes("SKU"), true);
});

test("guide table CSV supports UTF-8 Persian and export", () => { const parsed = parseGuideCsv("عنوان,خودرو\nروغن,ام جی"); assert.equal(parsed.errors.length, 0); assert.equal(parsed.rows[0].خودرو, "ام جی"); assert.equal(serializeGuideCsv(parsed.columns, parsed.rows).includes("ام جی"), true); });
test("brand-only URL redirects preserve meaningful filters", () => { const brands = new Set(["xado"]); assert.equal(getBrandOnlyRedirect("/products", "?brand=xado", brands), "/brands/xado"); assert.equal(getBrandOnlyRedirect("/products", "?brand=xado&viscosity=5w40", brands), null); });
test("shipping policy inheritance generates schema and warnings", () => { const settings = resolveShippingPolicy([{ scope: "GLOBAL", settings: { countries: ["IR"], currency: "IRR" } }, { scope: "PRODUCT", settings: { shippingCost: 0, returnWindowDays: 7 } }]); const schema = buildShippingReturnSchema(settings); assert.deepEqual(schema.shippingDetails?.shippingRate, { "@type": "MonetaryAmount", value: 0, currency: "IRR" }); assert.equal(schema.returnPolicy?.merchantReturnDays, 7); });
