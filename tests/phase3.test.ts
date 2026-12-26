import test from "node:test";
import assert from "node:assert/strict";
import { calculatePackageCombination, normalizeSearchText, normalizeViscosity, nextReminderDate, validatePublicText } from "@/lib/phase3";

test("phase 3 search normalizes Persian letters, digits and whitespace", () => {
  assert.equal(normalizeSearchText("  روغنِ ۵W-۳۰ كاستر  "), "روغن 5w-30 کاستر");
  assert.equal(normalizeViscosity("۵ W ۳۰"), "5w30");
});

test("phase 3 reminder schedule respects a bounded month interval", () => {
  const now = new Date("2026-01-15T00:00:00Z");
  assert.equal(nextReminderDate({ intervalMonths: 6 }, now).toISOString().slice(0, 10), "2026-07-15");
  assert.equal(nextReminderDate({ intervalMonths: 100 }, now).toISOString().slice(0, 10), "2028-01-15");
});

test("public lead validation rejects empty and oversized values", () => {
  assert.equal(validatePublicText("Oilbar", 10), true);
  assert.equal(validatePublicText("", 10), false);
  assert.equal(validatePublicText("x".repeat(11), 10), false);
});

test("oil calculator selects a verified package without underfilling", () => {
  const result = calculatePackageCombination(4.5, [{ id: "4l", name: "چهار لیتری", volumeLit: 4, price: 100, stock: 2 }, { id: "1l", name: "یک لیتری", volumeLit: 1, price: 30, stock: 2 }]);
  assert.equal(result?.purchasedLiters, 5);
  assert.equal(result?.excessLiters, 0.5);
});

test("oil calculator can combine package sizes while respecting stock", () => {
  const result = calculatePackageCombination(5.2, [
    { id: "4l", name: "چهار لیتری", volumeLit: 4, price: 100, stock: 1 },
    { id: "2l", name: "دو لیتری", volumeLit: 2, price: 60, stock: 2 },
    { id: "1l", name: "یک لیتری", volumeLit: 1, price: 30, stock: 1 },
  ]);
  assert.ok(result);
  assert.ok(result.purchasedLiters >= 5.2);
  assert.equal(result.items.reduce((sum, item) => sum + item.quantity, 0), 2);
});
