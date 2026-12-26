"use server";

import { revalidatePath } from "next/cache";
import { ensureAdminAction, ensureRoleAccess } from "@/lib/auth";
import { createAuditLog } from "@/lib/admin-audit";
import { buildProductGroupPreview } from "@/lib/product-grouping";
import prisma from "@/lib/prisma";
import type { ActionResult } from "./types";

const text = (value: FormDataEntryValue | null) => String(value ?? "").trim();
const ids = (value: FormDataEntryValue | null) => text(value).split(",").map((v) => v.trim()).filter(Boolean);
async function admin() { const auth = await ensureAdminAction(); ensureRoleAccess((auth.session as { user?: { role?: string } } | null)?.user?.role, ["ADMIN", "OPERATIONS_MANAGER", "CONTENT_MANAGER"]); return auth; }
function done() { revalidatePath("/admin"); revalidatePath("/products", "layout"); return { success: true } as ActionResult; }

export async function saveProductGroupDraftAction(formData: FormData): Promise<ActionResult> {
  const { userId } = await admin();
  const mainProductId = text(formData.get("mainProductId"));
  const memberIds = formData.getAll("memberIds").flatMap((value) => ids(value)).filter((id) => id !== mainProductId);
  const name = text(formData.get("name")) || "گروه تنوع محصول";
  if (!mainProductId || !memberIds.length) return { success: false, message: "محصول اصلی و حداقل یک عضو را انتخاب کنید." };
  const products = await prisma.product.findMany({ where: { id: { in: [mainProductId, ...memberIds] } }, select: { id: true, name: true, slug: true, sku: true, stock: true, price: true, packagingSizeLit: true } });
  const main = products.find((p) => p.id === mainProductId);
  if (!main || products.length !== memberIds.length + 1) return { success: false, message: "یکی از محصولات انتخاب‌شده پیدا نشد." };
  const preview = buildProductGroupPreview({ ...main, price: Number(main.price), packagingSizeLit: main.packagingSizeLit ? Number(main.packagingSizeLit) : null }, products.filter((p) => p.id !== mainProductId).map((p) => ({ ...p, price: Number(p.price), packagingSizeLit: p.packagingSizeLit ? Number(p.packagingSizeLit) : null })));
  const group = await prisma.productGroup.create({ data: { name, mainProductId, status: preview.canApply ? "APPROVED" : "DRAFT", preview, conflictSummary: { conflicts: preview.conflicts }, members: { create: products.filter((p) => p.id !== mainProductId).map((p) => ({ productId: p.id, volumeLit: p.packagingSizeLit, skuSnapshot: p.sku, stockSnapshot: p.stock, priceSnapshot: p.price })) }, history: { create: { action: "PREVIEW", snapshot: preview, actorId: userId } } } });
  await createAuditLog({ actorUserId: userId, targetType: "product_group", targetId: group.id, action: "preview", summary: `پیش‌نمایش گروه «${name}» ساخته شد.` });
  return { ...done(), message: preview.conflicts.length ? `پیش‌نمایش ذخیره شد؛ ${preview.conflicts.length} تعارض نیاز به اصلاح دارد.` : "پیش‌نمایش ذخیره شد و آمادهٔ تأیید نهایی است." };
}

export async function applyProductGroupAction(formData: FormData): Promise<ActionResult> {
  const { userId } = await admin(); const id = text(formData.get("id")); if (!id) return { success: false, message: "گروه نامعتبر است." };
  const group = await prisma.productGroup.findUnique({ where: { id }, include: { mainProduct: true, members: { include: { product: true } } } });
  if (!group || group.status === "APPLIED") return { success: false, message: "این گروه قابل اعمال نیست." };
  const preview = (group.preview ?? {}) as { conflicts?: string[] }; if (preview.conflicts?.length) return { success: false, message: "تا رفع تعارض‌ها امکان اعمال گروه وجود ندارد." };
  const result = await prisma.$transaction(async (tx) => {
    const variantIds: string[] = []; const redirectIds: string[] = [];
    for (const member of group.members) {
      const variant = await tx.productVariant.create({ data: { productId: group.mainProductId, title: member.product.name, volumeLit: member.volumeLit, regularPrice: member.product.price, stock: member.product.stock, imageUrls: member.product.imageUrl ? [member.product.imageUrl] : [], isDefault: false, isActive: true } });
      variantIds.push(variant.id);
      const redirect = await tx.seoRedirect.upsert({ where: { sourcePath: `/products/${member.product.slug}` }, update: { destinationPath: `/products/${group.mainProduct.slug}`, statusCode: 301, isActive: true, description: "انتقال محصول عضو گروه به محصول اصلی" }, create: { sourcePath: `/products/${member.product.slug}`, destinationPath: `/products/${group.mainProduct.slug}`, statusCode: 301, description: "انتقال محصول عضو گروه به محصول اصلی" } });
      redirectIds.push(redirect.id);
    }
    await tx.productGroup.update({ where: { id }, data: { status: "APPLIED", createdVariantIds: variantIds, legacyRedirects: redirectIds, history: { create: { action: "APPLY", snapshot: { variantIds, redirectIds }, actorId: userId } } } });
    return { variantIds };
  });
  await createAuditLog({ actorUserId: userId, targetType: "product_group", targetId: id, action: "apply", summary: "گروه محصولات با حفظ محصولات، سفارش‌ها و نظرات اعمال شد." });
  return { ...done(), message: `${result.variantIds.length.toLocaleString("fa-IR")} تنوع به محصول اصلی اضافه شد.` };
}

export async function rollbackProductGroupAction(formData: FormData): Promise<ActionResult> {
  const { userId } = await admin(); const id = text(formData.get("id")); if (!id) return { success: false, message: "گروه نامعتبر است." };
  const group = await prisma.productGroup.findUnique({ where: { id }, include: { members: true } }); if (!group || group.status !== "APPLIED") return { success: false, message: "فقط گروه اعمال‌شده قابل بازگشت است." };
  await prisma.$transaction(async (tx) => { if (group.createdVariantIds.length) await tx.productVariant.deleteMany({ where: { id: { in: group.createdVariantIds }, cartItems: { none: {} }, orderItems: { none: {} } } }); if (group.legacyRedirects.length) await tx.seoRedirect.deleteMany({ where: { id: { in: group.legacyRedirects } } }); await tx.productGroup.update({ where: { id }, data: { status: "ROLLED_BACK", history: { create: { action: "ROLLBACK", snapshot: { removedVariantIds: group.createdVariantIds }, actorId: userId } } } }); });
  await createAuditLog({ actorUserId: userId, targetType: "product_group", targetId: id, action: "rollback", summary: "گروه محصول به‌صورت امن بازگردانی شد." }); return done();
}
