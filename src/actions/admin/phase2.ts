"use server";

import { revalidatePath } from "next/cache";
import { ensureAdminAction, ensureRoleAccess } from "@/lib/auth";
import { createAuditLog } from "@/lib/admin-audit";
import prisma from "@/lib/prisma";
import type { ActionResult } from "./types";

function text(value: FormDataEntryValue | null) { return String(value ?? "").trim(); }
function int(value: FormDataEntryValue | null, fallback = 0) { const n = Number(value); return Number.isFinite(n) ? Math.trunc(n) : fallback; }
function json(value: FormDataEntryValue | null, fallback: unknown = {}) { try { return value ? JSON.parse(String(value)) : fallback; } catch { return fallback; } }
async function admin() { const auth = await ensureAdminAction(); const role = (auth.session as { user?: { role?: string } } | null)?.user?.role; ensureRoleAccess(role, ["ADMIN", "CONTENT_MANAGER", "OPERATIONS_MANAGER"]); return auth; }
function done() { revalidatePath("/admin"); revalidatePath("/products", "layout"); revalidatePath("/blog", "layout"); revalidatePath("/cars", "layout"); return { success: true } as ActionResult; }

export async function saveProductVariantAction(formData: FormData): Promise<ActionResult> {
  const { userId } = await admin();
  const id = text(formData.get("id"));
  const productId = text(formData.get("productId"));
  const title = text(formData.get("title"));
  if (!productId || !title) return { success: false, message: "محصول و عنوان تنوع الزامی است." };
  const data = { productId, title, sku: text(formData.get("sku")) || null, barcode: text(formData.get("barcode")) || null, gtin: text(formData.get("gtin")) || null, mpn: text(formData.get("mpn")) || null, volumeLit: formData.get("volumeLit") ? Number(formData.get("volumeLit")) : null, regularPrice: formData.get("regularPrice") ? Number(formData.get("regularPrice")) : null, discountedPrice: formData.get("discountedPrice") ? Number(formData.get("discountedPrice")) : null, stock: Math.max(0, int(formData.get("stock"))), weightGrams: formData.get("weightGrams") ? int(formData.get("weightGrams")) : null, imageUrls: text(formData.get("imageUrls")).split(/\r?\n|,/).map((v) => v.trim()).filter(Boolean), isActive: formData.get("isActive") !== "off", displayOrder: int(formData.get("displayOrder")), isDefault: formData.get("isDefault") === "on" };
  const saved = id ? await prisma.productVariant.update({ where: { id }, data }) : await prisma.productVariant.create({ data });
  if (data.isDefault) await prisma.productVariant.updateMany({ where: { productId, NOT: { id: saved.id } }, data: { isDefault: false } });
  await createAuditLog({ actorUserId: userId, targetType: "product_variant", targetId: saved.id, action: id ? "update" : "create", summary: `تنوع «${title}» ذخیره شد.` });
  return done();
}

export async function deleteProductVariantAction(formData: FormData): Promise<ActionResult> {
  const { userId } = await admin(); const id = text(formData.get("id")); if (!id) return { success: false, message: "تنوع نامعتبر است." };
  await prisma.productVariant.delete({ where: { id } }); await createAuditLog({ actorUserId: userId, targetType: "product_variant", targetId: id, action: "delete", summary: "تنوع محصول حذف شد." }); return done();
}

export async function saveAttributeDefinitionAction(formData: FormData): Promise<ActionResult> {
  const { userId } = await admin(); const id = text(formData.get("id")); const name = text(formData.get("name")); const slug = text(formData.get("slug"));
  if (!name || !slug) return { success: false, message: "نام و slug ویژگی الزامی است." };
  const data = { name, slug, fieldType: text(formData.get("fieldType")) as "TEXT" | "NUMBER" | "SELECT" | "MULTI_SELECT" | "BOOLEAN" | "MEASUREMENT" | "JSON", unit: text(formData.get("unit")) || null, categoryIds: text(formData.get("categoryIds")).split(",").map((v) => v.trim()).filter(Boolean), isRequired: formData.get("isRequired") === "on", isFilterable: formData.get("isFilterable") === "on", isComparable: formData.get("isComparable") === "on", isVisible: formData.get("isVisible") !== "off", displayOrder: int(formData.get("displayOrder")) };
  const saved = id ? await prisma.productAttributeDefinition.update({ where: { id }, data }) : await prisma.productAttributeDefinition.create({ data });
  await createAuditLog({ actorUserId: userId, targetType: "attribute_definition", targetId: saved.id, action: id ? "update" : "create", summary: `ویژگی «${name}» ذخیره شد.` }); return done();
}

export async function saveProductAttributeValueAction(formData: FormData): Promise<ActionResult> {
  await admin(); const definitionId = text(formData.get("definitionId")); const productId = text(formData.get("productId")) || null; const variantId = text(formData.get("variantId")) || null;
  if (!definitionId || (!productId && !variantId)) return { success: false, message: "ویژگی و محصول/تنوع الزامی است." };
  await prisma.productAttributeValue.deleteMany({ where: { definitionId, productId, variantId } });
  await prisma.productAttributeValue.create({ data: { definitionId, productId, variantId, valueText: text(formData.get("valueText")) || null, valueNumber: formData.get("valueNumber") ? Number(formData.get("valueNumber")) : null, valueBoolean: formData.get("valueBoolean") === "true" ? true : formData.get("valueBoolean") === "false" ? false : null, valueJson: formData.get("valueJson") ? json(formData.get("valueJson")) : undefined } });
  return done();
}

export async function saveRecommendationAction(formData: FormData): Promise<ActionResult> {
  const { userId } = await admin(); const sourceId = text(formData.get("sourceId")); const targetId = text(formData.get("targetId"));
  if (!sourceId || !targetId || sourceId === targetId) return { success: false, message: "محصول مبدا و مقصد باید متفاوت باشند." };
  const saved = await prisma.productRecommendation.upsert({ where: { sourceId_targetId: { sourceId, targetId } }, update: { reason: text(formData.get("reason")) || null, sortOrder: int(formData.get("sortOrder")), isActive: formData.get("isActive") !== "off" }, create: { sourceId, targetId, reason: text(formData.get("reason")) || null, sortOrder: int(formData.get("sortOrder")) } });
  await createAuditLog({ actorUserId: userId, targetType: "product_recommendation", targetId: saved.id, action: "upsert", summary: "محصول مشابه دستی ذخیره شد." }); return done();
}

export async function saveRecommendationRuleAction(formData: FormData): Promise<ActionResult> {
  const { userId } = await admin(); const id = text(formData.get("id")); const name = text(formData.get("name")); if (!name) return { success: false, message: "نام قانون الزامی است." };
  const data = { name, mode: text(formData.get("mode")) as "AUTOMATIC" | "MANUAL" | "COMBINED", conditions: json(formData.get("conditions"), {}), weight: int(formData.get("weight"), 1), priority: int(formData.get("priority")), maxItems: Math.max(1, int(formData.get("maxItems"), 6)), isActive: formData.get("isActive") !== "off", sectionTitle: text(formData.get("sectionTitle")) || null };
  const saved = id ? await prisma.productRecommendationRule.update({ where: { id }, data }) : await prisma.productRecommendationRule.create({ data }); await createAuditLog({ actorUserId: userId, targetType: "recommendation_rule", targetId: saved.id, action: id ? "update" : "create", summary: "قانون محصولات مشابه ذخیره شد." }); return done();
}

export async function moderateProductReviewAction(formData: FormData): Promise<ActionResult> {
  const { userId } = await admin(); const id = text(formData.get("id")); const status = text(formData.get("status")) as "PENDING" | "APPROVED" | "REJECTED" | "HIDDEN"; if (!id) return { success: false, message: "نظر نامعتبر است." };
  const review = await prisma.productReview.update({ where: { id }, data: { status, adminResponse: text(formData.get("adminResponse")) || null, respondedAt: text(formData.get("adminResponse")) ? new Date() : null } });
  const aggregate = await prisma.productReview.aggregate({ where: { productId: review.productId, status: "APPROVED" }, _avg: { rating: true }, _count: { _all: true } });
  await prisma.product.update({ where: { id: review.productId }, data: { averageRating: aggregate._avg.rating == null ? null : Number(aggregate._avg.rating.toFixed(1)), reviewCount: aggregate._count._all } });
  await createAuditLog({ actorUserId: userId, targetType: "product_review", targetId: id, action: "moderate", summary: `وضعیت نظر به ${status} تغییر کرد.` }); return done();
}

export async function bulkModerateReviewsAction(formData: FormData): Promise<ActionResult> {
  const { userId } = await admin();
  const ids = text(formData.get("ids")).split(",").map((value) => value.trim()).filter(Boolean);
  const status = text(formData.get("status")) as "PENDING" | "APPROVED" | "REJECTED" | "HIDDEN";
  if (!ids.length || !["PENDING", "APPROVED", "REJECTED", "HIDDEN"].includes(status)) return { success: false, message: "شناسه‌ها و وضعیت گروهی معتبر نیستند." };
  await prisma.productReview.updateMany({ where: { id: { in: ids } }, data: { status } });
  const products = await prisma.productReview.findMany({ where: { id: { in: ids } }, select: { productId: true }, distinct: ["productId"] });
  for (const product of products) {
    const aggregate = await prisma.productReview.aggregate({ where: { productId: product.productId, status: "APPROVED" }, _avg: { rating: true }, _count: { _all: true } });
    await prisma.product.update({ where: { id: product.productId }, data: { averageRating: aggregate._avg.rating == null ? null : Number(aggregate._avg.rating.toFixed(1)), reviewCount: aggregate._count._all } });
  }
  await createAuditLog({ actorUserId: userId, targetType: "product_review", targetId: ids.join(","), action: "bulk_moderate", summary: `وضعیت ${ids.length} نظر به ${status} تغییر کرد.` });
  return done();
}

export async function answerProductQuestionAction(formData: FormData): Promise<ActionResult> {
  const { userId } = await admin(); const id = text(formData.get("id")); const answer = text(formData.get("answer")); if (!id || !answer) return { success: false, message: "پاسخ نمی‌تواند خالی باشد." };
  await prisma.productQuestion.update({ where: { id }, data: { answer, status: "ANSWERED", answeredAt: new Date() } }); await createAuditLog({ actorUserId: userId, targetType: "product_question", targetId: id, action: "answer", summary: "پرسش محصول پاسخ داده شد." }); return done();
}

export async function saveStorePolicyAction(formData: FormData): Promise<ActionResult> {
  const { userId } = await admin(); const id = text(formData.get("id")); const key = text(formData.get("key")); const title = text(formData.get("title")); const content = text(formData.get("content")); if (!key || !title || !content) return { success: false, message: "کلید، عنوان و متن سیاست الزامی است." };
  const settings = { countries: text(formData.get("countries")).split(",").map((v) => v.trim()).filter(Boolean), currency: text(formData.get("currency")) || "IRR", shippingCost: text(formData.get("shippingCost")) || "", handlingMin: text(formData.get("handlingMin")) || "", handlingMax: text(formData.get("handlingMax")) || "", transitMin: text(formData.get("transitMin")) || "", transitMax: text(formData.get("transitMax")) || "", returnWindowDays: text(formData.get("returnWindowDays")) || "", returnMethod: text(formData.get("returnMethod")) || "", returnFees: text(formData.get("returnFees")) || "" };
  const data = { scope: text(formData.get("scope")) as "GLOBAL" | "CATEGORY" | "PRODUCT", key, title, content, settings, categoryId: text(formData.get("categoryId")) || null, productId: text(formData.get("productId")) || null, isVisible: formData.get("isVisible") !== "off" };
  const saved = id ? await prisma.storePolicy.update({ where: { id }, data }) : await prisma.storePolicy.create({ data }); await createAuditLog({ actorUserId: userId, targetType: "store_policy", targetId: saved.id, action: id ? "update" : "create", summary: `سیاست «${title}» ذخیره شد.` }); return done();
}

export async function saveMediaMetadataAction(formData: FormData): Promise<ActionResult> {
  const { userId } = await admin(); const id = text(formData.get("id")); if (!id) return { success: false, message: "رسانه نامعتبر است." };
  await prisma.mediaAsset.update({ where: { id }, data: { alt: text(formData.get("alt")) || null, title: text(formData.get("title")) || null, optimizationQuality: Math.min(100, Math.max(1, int(formData.get("quality"), 82))), optimizationStatus: "READY" } }); await createAuditLog({ actorUserId: userId, targetType: "media_asset", targetId: id, action: "update", summary: "اطلاعات رسانه ذخیره شد." }); return done();
}

export async function saveCompatibilityAction(formData: FormData): Promise<ActionResult> {
  const { userId } = await admin();
  const id = text(formData.get("id"));
  const productId = text(formData.get("productId"));
  const carId = text(formData.get("carId"));
  if (!productId || !carId) return { success: false, message: "محصول و خودرو الزامی است." };
  const data = {
    productId,
    carId,
    note: text(formData.get("note")) || null,
    viscosityOverride: text(formData.get("viscosityOverride")) || null,
    requirements: formData.get("requirements") ? json(formData.get("requirements"), {}) : undefined,
    sourceName: text(formData.get("sourceName")) || null,
    sourceUrl: text(formData.get("sourceUrl")) || null,
    yearFrom: formData.get("yearFrom") ? int(formData.get("yearFrom")) : null,
    yearTo: formData.get("yearTo") ? int(formData.get("yearTo")) : null,
    engineCode: text(formData.get("engineCode")) || null,
    isVerified: formData.get("isVerified") === "on",
  };
  const saved = id ? await prisma.productCar.update({ where: { id }, data }) : await prisma.productCar.upsert({ where: { productId_carId: { productId, carId } }, update: data, create: data });
  await createAuditLog({ actorUserId: userId, targetType: "product_car", targetId: saved.id, action: id ? "update" : "upsert", summary: "سازگاری محصول و خودرو ذخیره شد." });
  return done();
}

export async function deleteCompatibilityAction(formData: FormData): Promise<ActionResult> {
  const { userId } = await admin();
  const id = text(formData.get("id"));
  if (!id) return { success: false, message: "رابطهٔ سازگاری نامعتبر است." };
  await prisma.productCar.delete({ where: { id } });
  await createAuditLog({ actorUserId: userId, targetType: "product_car", targetId: id, action: "delete", summary: "رابطهٔ سازگاری حذف شد." });
  return done();
}

export async function importCompatibilityCsvAction(formData: FormData): Promise<ActionResult> {
  await admin();
  const csv = text(formData.get("csv"));
  const rows = csv.split(/\r?\n/).map((line) => line.split(",").map((cell) => cell.trim())).filter((row) => row.length >= 2 && row[0] !== "productId");
  let imported = 0;
  for (const [productId, carId, viscosityOverride, yearFrom, yearTo, engineCode, sourceName, sourceUrl] of rows) {
    if (!productId || !carId) continue;
    await prisma.productCar.upsert({ where: { productId_carId: { productId, carId } }, update: { viscosityOverride: viscosityOverride || null, yearFrom: yearFrom ? Number(yearFrom) : null, yearTo: yearTo ? Number(yearTo) : null, engineCode: engineCode || null, sourceName: sourceName || null, sourceUrl: sourceUrl || null, isVerified: false }, create: { productId, carId, viscosityOverride: viscosityOverride || null, yearFrom: yearFrom ? Number(yearFrom) : null, yearTo: yearTo ? Number(yearTo) : null, engineCode: engineCode || null, sourceName: sourceName || null, sourceUrl: sourceUrl || null, isVerified: false } });
    imported += 1;
  }
  return { ...done(), message: `${imported.toLocaleString("fa-IR")} رابطه وارد شد؛ برای انتشار باید تأیید شود.` };
}

export async function bulkOptimizeMediaAction(formData: FormData): Promise<ActionResult> {
  await admin();
  const ids = text(formData.get("ids")).split(",").map((value) => value.trim()).filter(Boolean);
  if (!ids.length) return { success: false, message: "رسانه‌ای انتخاب نشده است." };
  await prisma.mediaAsset.updateMany({ where: { id: { in: ids }, mimeType: { startsWith: "image/" } }, data: { optimizationStatus: "QUEUED" } });
  return { ...done(), message: `${ids.length.toLocaleString("fa-IR")} رسانه برای بهینه‌سازی صف شد.` };
}

export async function recalculateMediaUsageAction(): Promise<ActionResult> {
  await admin();
  const media = await prisma.mediaAsset.findMany({ select: { id: true, url: true } });
  for (const asset of media) {
    const [products, categories, brands, cars, posts, pages, blocks] = await Promise.all([
      prisma.product.count({ where: { imageUrl: asset.url } }),
      prisma.category.count({ where: { imageUrl: asset.url } }),
      prisma.brand.count({ where: { imageUrl: asset.url } }),
      prisma.car.count({ where: { imageUrl: asset.url } }),
      prisma.blogPost.count({ where: { coverImage: asset.url } }),
      prisma.managedPage.count({ where: { shareImageUrl: asset.url } }),
      prisma.homepageBlock.count({ where: { imageUrl: asset.url } }),
    ]);
    await prisma.mediaAsset.update({ where: { id: asset.id }, data: { usageCount: products + categories + brands + cars + posts + pages + blocks } });
  }
  return { ...done(), message: `${media.length.toLocaleString("fa-IR")} رسانه بررسی و شمارش استفاده به‌روزرسانی شد.` };
}

export async function deleteMediaAction(formData: FormData): Promise<ActionResult> {
  const { userId } = await admin();
  const id = text(formData.get("id"));
  if (!id) return { success: false, message: "رسانه نامعتبر است." };
  const media = await prisma.mediaAsset.findUnique({ where: { id } });
  if (!media) return { success: false, message: "رسانه پیدا نشد." };
  if (media.usageCount > 0) return { success: false, message: "این رسانه در صفحات فروشگاه استفاده شده و قابل حذف نیست." };
  await prisma.mediaAsset.delete({ where: { id } });
  await createAuditLog({ actorUserId: userId, targetType: "media_asset", targetId: id, action: "delete", summary: "رسانه حذف شد." });
  return done();
}

export async function saveCategoryGuideAction(formData: FormData): Promise<ActionResult> { await admin(); const id = text(formData.get("id")); if (!id) return { success: false, message: "دسته نامعتبر است." }; await prisma.category.update({ where: { id }, data: { parentId: text(formData.get("parentId")) || null, guideTable: json(formData.get("guideTable"), []), relatedArticleIds: text(formData.get("relatedArticleIds")).split(",").map((v) => v.trim()).filter(Boolean), sectionSettings: json(formData.get("sectionSettings"), {}) } }); return done(); }
export async function saveFilterConfigAction(formData: FormData): Promise<ActionResult> { const { userId } = await admin(); const id = text(formData.get("id")); const key = text(formData.get("key")); const title = text(formData.get("title")); if (!key || !title) return { success: false, message: "کلید و عنوان فیلتر الزامی است." }; const categoryId = text(formData.get("categoryId")) || null; const data = { categoryId, key, title, fieldType: text(formData.get("fieldType")) || "MULTI_SELECT", values: json(formData.get("values"), []), sortOrder: int(formData.get("sortOrder")), isVisible: formData.get("isVisible") !== "off", noIndex: formData.get("noIndex") !== "off", canonicalTemplate: text(formData.get("canonicalTemplate")) || null }; const existing = id ? null : await prisma.productFilterConfig.findFirst({ where: { categoryId, key } }); const saved = id ? await prisma.productFilterConfig.update({ where: { id }, data }) : existing ? await prisma.productFilterConfig.update({ where: { id: existing.id }, data }) : await prisma.productFilterConfig.create({ data }); await createAuditLog({ actorUserId: userId, targetType: "product_filter_config", targetId: saved.id, action: id || existing ? "update" : "create", summary: `فیلتر «${title}» ذخیره شد.` }); return done(); }
export async function saveFilterLandingAction(formData: FormData): Promise<ActionResult> { const { userId } = await admin(); const id = text(formData.get("id")); const slug = text(formData.get("slug")); const title = text(formData.get("title")); if (!slug || !title) return { success: false, message: "slug و عنوان صفحهٔ فیلتر الزامی است." }; const data = { categoryId: text(formData.get("categoryId")) || null, slug, title, description: text(formData.get("description")) || null, params: json(formData.get("params"), {}), canonicalUrl: text(formData.get("canonicalUrl")) || null, noIndex: formData.get("noIndex") !== "off", isPublished: formData.get("isPublished") === "on" }; const saved = id ? await prisma.productFilterLanding.update({ where: { id }, data }) : await prisma.productFilterLanding.create({ data }); await createAuditLog({ actorUserId: userId, targetType: "product_filter_landing", targetId: saved.id, action: id ? "update" : "create", summary: `صفحهٔ فیلتر «${title}» ذخیره شد.` }); return done(); }
export async function saveBrandContentAction(formData: FormData): Promise<ActionResult> { await admin(); const id = text(formData.get("id")); if (!id) return { success: false, message: "برند نامعتبر است." }; await prisma.brand.update({ where: { id }, data: { nameEn: text(formData.get("nameEn")) || null, countryOfOrigin: text(formData.get("countryOfOrigin")) || null, manufacturerInfo: text(formData.get("manufacturerInfo")) || null, topContent: text(formData.get("topContent")) || null, bottomContent: text(formData.get("bottomContent")) || null, representationCertificates: json(formData.get("representationCertificates"), []), certificateDescription: text(formData.get("certificateDescription")) || null, faqItems: json(formData.get("faqItems"), []), sectionOrder: json(formData.get("sectionOrder"), []), videoUrl: text(formData.get("videoUrl")) || null, videoCoverUrl: text(formData.get("videoCoverUrl")) || null, videoTitle: text(formData.get("videoTitle")) || null, videoDescription: text(formData.get("videoDescription")) || null, videoDurationSeconds: formData.get("videoDurationSeconds") ? int(formData.get("videoDurationSeconds")) : null, audioUrl: text(formData.get("audioUrl")) || null, audioTitle: text(formData.get("audioTitle")) || null, audioDurationSeconds: formData.get("audioDurationSeconds") ? int(formData.get("audioDurationSeconds")) : null, audioTranscript: text(formData.get("audioTranscript")) || null, seoTitle: text(formData.get("seoTitle")) || null, seoDescription: text(formData.get("seoDescription")) || null, h1: text(formData.get("h1")) || null, canonicalUrl: text(formData.get("canonicalUrl")) || null, noIndex: formData.get("noIndex") === "on" } }); return done(); }
export async function saveCarContentAction(formData: FormData): Promise<ActionResult> { await admin(); const id = text(formData.get("id")); if (!id) return { success: false, message: "خودرو نامعتبر است." }; await prisma.car.update({ where: { id }, data: { seoTitle: text(formData.get("seoTitle")) || null, seoDescription: text(formData.get("seoDescription")) || null, h1: text(formData.get("h1")) || null, canonicalUrl: text(formData.get("canonicalUrl")) || null, topContent: text(formData.get("topContent")) || null, bottomContent: text(formData.get("bottomContent")) || null, technicalSource: text(formData.get("technicalSource")) || null, technicalSpecs: json(formData.get("technicalSpecs"), {}), faqItems: json(formData.get("faqItems"), []), customSchemaJson: text(formData.get("customSchemaJson")) || null, sectionOrder: json(formData.get("sectionOrder"), []), videoUrl: text(formData.get("videoUrl")) || null, videoCoverUrl: text(formData.get("videoCoverUrl")) || null, videoTitle: text(formData.get("videoTitle")) || null, videoDescription: text(formData.get("videoDescription")) || null, videoDurationSeconds: formData.get("videoDurationSeconds") ? int(formData.get("videoDurationSeconds")) : null, audioUrl: text(formData.get("audioUrl")) || null, audioTitle: text(formData.get("audioTitle")) || null, audioDurationSeconds: formData.get("audioDurationSeconds") ? int(formData.get("audioDurationSeconds")) : null, audioTranscript: text(formData.get("audioTranscript")) || null, noIndex: formData.get("noIndex") === "on" } }); return done(); }
export async function saveCarAction(formData: FormData): Promise<ActionResult> {
  const { userId } = await admin();
  const id = text(formData.get("id"));
  const slug = text(formData.get("slug"));
  const manufacturer = text(formData.get("manufacturer"));
  const model = text(formData.get("model"));
  if (!slug || !manufacturer || !model) return { success: false, message: "slug، سازنده و مدل خودرو الزامی است." };
  const collision = await prisma.car.findUnique({ where: { slug }, select: { id: true } });
  if (collision && collision.id !== id) return { success: false, message: "این slug قبلاً برای خودرو دیگری ثبت شده است." };
  const old = id ? await prisma.car.findUnique({ where: { id }, select: { slug: true, previousSlugs: true } }) : null;
  const yearFrom = formData.get("yearFrom") ? int(formData.get("yearFrom")) : null; const yearTo = formData.get("yearTo") ? int(formData.get("yearTo")) : null; if (yearFrom && yearTo && yearFrom > yearTo) return { success: false, message: "سال شروع نمی‌تواند بعد از سال پایان باشد." };
  const data = { slug, manufacturer, model, generation: text(formData.get("generation")) || null, trim: text(formData.get("trim")) || null, engineCode: text(formData.get("engineCode")) || null, engineType: text(formData.get("engineType")) || null, yearFrom, yearTo, oilCapacityLit: formData.get("oilCapacityLit") ? Number(formData.get("oilCapacityLit")) : null, viscosity: text(formData.get("viscosity")) || null, specification: text(formData.get("specification")) || null, imageUrl: text(formData.get("imageUrl")) || null, imageAlt: text(formData.get("imageAlt")) || null, imageTitle: text(formData.get("imageTitle")) || null, isActive: formData.get("isActive") !== "off", isVerified: formData.get("isVerified") === "on" };
  const previousSlugs = old && old.slug !== slug ? Array.from(new Set([...old.previousSlugs, old.slug])) : old?.previousSlugs ?? [];
  const saved = id ? await prisma.car.update({ where: { id }, data: { ...data, previousSlugs } }) : await prisma.car.create({ data: { ...data, previousSlugs } });
  if (old && old.slug !== slug) await prisma.seoRedirect.upsert({ where: { sourcePath: `/cars/${old.slug}` }, update: { destinationPath: `/cars/${slug}`, statusCode: 301, isActive: true }, create: { sourcePath: `/cars/${old.slug}`, destinationPath: `/cars/${slug}`, statusCode: 301, isActive: true, description: "انتقال خودکار پس از تغییر slug خودرو" } });
  await createAuditLog({ actorUserId: userId, targetType: "car", targetId: saved.id, action: id ? "update" : "create", summary: `خودرو «${manufacturer} ${model}» ذخیره شد.` });
  return done();
}
export async function importCarsCsvAction(formData: FormData): Promise<ActionResult> {
  const { userId } = await admin();
  const csv = text(formData.get("csv"));
  const rows = csv.split(/\r?\n/).map((line) => line.split(",").map((cell) => cell.trim())).filter((row) => row.length >= 3 && row[0] !== "slug");
  let imported = 0;
  const invalid: string[] = [];
  for (const [slug, manufacturer, model, generation, trim, engineCode, engineType, yearFrom, yearTo] of rows) {
    if (!slug || !manufacturer || !model) continue;
    if (yearFrom && yearTo && int(yearFrom) > int(yearTo)) { invalid.push(slug); continue; }
    await prisma.car.upsert({ where: { slug }, update: { manufacturer, model, generation: generation || null, trim: trim || null, engineCode: engineCode || null, engineType: engineType || null, yearFrom: yearFrom ? int(yearFrom) : null, yearTo: yearTo ? int(yearTo) : null }, create: { slug, manufacturer, model, generation: generation || null, trim: trim || null, engineCode: engineCode || null, engineType: engineType || null, yearFrom: yearFrom ? int(yearFrom) : null, yearTo: yearTo ? int(yearTo) : null } });
    imported += 1;
  }
  await createAuditLog({ actorUserId: userId, targetType: "car", targetId: "csv", action: "import", summary: `${imported} خودرو از CSV وارد شد.` });
  return { ...done(), message: `${imported.toLocaleString("fa-IR")} خودرو وارد شد${invalid.length ? `؛ ${invalid.length.toLocaleString("fa-IR")} ردیف نامعتبر نادیده گرفته شد` : ""}.` };
}

export async function bulkUpdateCarsAction(formData: FormData): Promise<ActionResult> { await admin(); const selected = text(formData.get("ids")).split(",").map((v) => v.trim()).filter(Boolean); if (!selected.length) return { success: false, message: "خودرویی انتخاب نشده است." }; await prisma.car.updateMany({ where: { id: { in: selected } }, data: { isActive: formData.get("isActive") === "on", isVerified: formData.get("isVerified") === "on" } }); return { ...done(), message: `${selected.length.toLocaleString("fa-IR")} خودرو به‌روزرسانی شد.` }; }
export async function saveArticleFeatureSettingsAction(formData: FormData): Promise<ActionResult> { const { userId } = await admin(); const data = { isEnabled: formData.get("isEnabled") !== "off", tocEnabled: formData.get("tocEnabled") !== "off", tocMinHeadings: Math.max(1, int(formData.get("tocMinHeadings"), 2)), tocLevels: text(formData.get("tocLevels")).split(",").map((v) => int(v)).filter((v) => [2,3,4].includes(v)), readingTimeEnabled: formData.get("readingTimeEnabled") !== "off", readingSpeedWpm: Math.max(80, int(formData.get("readingSpeedWpm"), 220)), publishedDateVisible: formData.get("publishedDateVisible") !== "off", updatedDateVisible: formData.get("updatedDateVisible") !== "off", progressEnabled: formData.get("progressEnabled") !== "off" }; await prisma.articleFeatureSetting.upsert({ where: { id: "default" }, update: data, create: { id: "default", ...data } }); await createAuditLog({ actorUserId: userId, targetType: "article_features", targetId: "default", action: "update", summary: "تنظیمات قابلیت‌های مقاله ذخیره شد." }); return done(); }
