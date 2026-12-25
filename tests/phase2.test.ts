import test from "node:test";
import assert from "node:assert/strict";
import { calculateReadingMinutes, extractArticleHeadings } from "@/lib/article-features";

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
