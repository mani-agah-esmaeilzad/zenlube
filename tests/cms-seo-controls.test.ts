import assert from "node:assert/strict";
import test from "node:test";

import { redirectManagementSchema, schemaConfigSchema, seoPageOverrideSchema, trackingIntegrationSchema } from "@/lib/validators";
import { trackingTargetMatches } from "@/lib/tracking";
import { buildProductStructuredData } from "@/lib/seo";

test("redirect management accepts only safe internal paths and blocks loops", () => {
  const valid = redirectManagementSchema.safeParse({ sourcePath: "/old", destinationPath: "/new?from=old", statusCode: "301" });
  assert.equal(valid.success, true);
  assert.equal(redirectManagementSchema.safeParse({ sourcePath: "/old", destinationPath: "https://example.com" }).success, false);
  assert.equal(redirectManagementSchema.safeParse({ sourcePath: "/old", destinationPath: "/old" }).success, false);
  assert.equal(redirectManagementSchema.safeParse({ sourcePath: "/api/auth", destinationPath: "/new" }).success, false);
});

test("structured-data configuration validates JSON and supports per-page overrides", () => {
  assert.equal(schemaConfigSchema.safeParse({ pageType: "PRODUCT", isEnabled: true, settings: '{"faq":true}' }).success, true);
  assert.equal(schemaConfigSchema.safeParse({ pageType: "PRODUCT", isEnabled: true, settings: "not-json" }).success, false);
  assert.equal(seoPageOverrideSchema.safeParse({ pageKey: "/products/oil", pageType: "PRODUCT", inherit: false, isEnabled: true, customJson: '{"@type":"Product"}' }).success, true);
  assert.equal(seoPageOverrideSchema.safeParse({ pageKey: "/products/oil", pageType: "PRODUCT", inherit: false, customJson: "<script>" }).success, false);
});

test("tracking integrations match only their configured storefront target", () => {
  assert.equal(trackingTargetMatches("ALL", "/anything"), true);
  assert.equal(trackingTargetMatches("HOME", "/"), true);
  assert.equal(trackingTargetMatches("HOME", "/products"), false);
  assert.equal(trackingTargetMatches("PRODUCT", "/products/oil"), true);
  assert.equal(trackingTargetMatches("PRODUCT", "/products"), false);
  assert.equal(trackingTargetMatches("CARS", "/cars/mg-360"), true);
});

test("tracking integration input requires a valid type and location", () => {
  const input = { name: "GA4", type: "GA4", trackingId: "G-TEST", location: "HEAD", pageTarget: "ALL", consentRequired: true, consentCategory: "analytics", isActive: true };
  assert.equal(trackingIntegrationSchema.safeParse(input).success, true);
  assert.equal(trackingIntegrationSchema.safeParse({ ...input, type: "UNKNOWN" }).success, false);
  assert.equal(trackingIntegrationSchema.safeParse({ ...input, location: "REMOTE" }).success, false);
});

test("product schema can include real weight, shipping and return policy settings", () => {
  const data = buildProductStructuredData({ baseUrl: "https://www.oilbar.ir", brandName: "Xado", categoryName: "مکمل", description: "محصول", imageUrl: "/products/xado.webp", inStock: true, name: "Energy Drive", price: 3750000, reviewCount: 0, slug: "energy-drive", shippingWeightGrams: 250, shippingDetails: { shippingRate: { "@type": "MonetaryAmount", value: 0, currency: "IRR" } }, returnPolicy: { applicableCountry: "IR" } });
  assert.deepEqual(data.weight, { "@type": "QuantitativeValue", value: 250, unitCode: "GRM" });
  assert.equal((data.offers as Record<string, unknown>).shippingDetails != null, true);
  assert.equal((data.offers as Record<string, unknown>).hasMerchantReturnPolicy != null, true);
});
