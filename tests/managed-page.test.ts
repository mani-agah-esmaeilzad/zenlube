import assert from "node:assert/strict";
import test from "node:test";

import { managedPageMediaSchema, managedPageSchema } from "@/lib/validators";

test("existing seeded managed pages can save SEO fields with their deterministic id", () => {
  const result = managedPageSchema.safeParse({
    id: "7f3f5c6c6f2a58a7f03d4d7f0",
    pageKey: "/products/example-product",
    h1: "Hi",
    noIndex: false,
    faqEnabled: true,
    videoEnabled: true,
    audioEnabled: true,
    faqItems: "[]",
  });

  assert.equal(result.success, true);
});

test("managed pages accept image metadata and valid custom JSON-LD", () => {
  const result = managedPageSchema.safeParse({
    pageKey: "/products/example-product",
    shareImageUrl: "/images/home/hero.webp",
    shareImageAlt: "بطری روغن موتور",
    shareImageTitle: "روغن موتور Oilbar",
    customSchemaJson: JSON.stringify({ "@context": "https://schema.org", "@type": "Product", name: "Oilbar" }),
    faqItems: "[]",
  });

  assert.equal(result.success, true);
  if (result.success) {
    assert.equal(result.data.shareImageAlt, "بطری روغن موتور");
    assert.equal(result.data.shareImageTitle, "روغن موتور Oilbar");
    assert.equal(typeof result.data.customSchemaJson, "string");
  }
});

test("managed pages reject malformed custom JSON-LD", () => {
  const result = managedPageSchema.safeParse({
    pageKey: "/products/example-product",
    customSchemaJson: "{not-json}",
    faqItems: "[]",
  });

  assert.equal(result.success, false);
  if (!result.success) assert.ok(result.error.flatten().fieldErrors.customSchemaJson?.length);
});

test("managed video cover metadata is validated", () => {
  const result = managedPageMediaSchema.safeParse({
    pageId: "seeded-page-id",
    type: "VIDEO",
    sourceUrl: "https://www.aparat.com/v/example",
    coverUrl: "/uploads/cover.webp",
    coverAlt: "نمایش تعویض روغن",
    coverTitle: "راهنمای تعویض روغن",
    title: "ویدیوی راهنما",
    sortOrder: 0,
    isVisible: true,
  });

  assert.equal(result.success, true);
});
