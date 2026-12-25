"use server";

import { createAuditLog } from "@/lib/admin-audit";
import { ensureAdminAction, ensureRoleAccess } from "@/lib/auth";
import { revalidateAdminSurface, revalidateStorefrontContent, revalidateStorefrontProduct } from "@/lib/storefront-revalidate";
import { blogCategorySchema, blogPostSchema, couponSchema, managedPageMediaSchema, managedPageSchema, marketingBannerSchema } from "@/lib/validators";
import {
  archiveBlogPost,
  deleteCoupon,
  deleteMarketingBanner,
  saveBlogCategory,
  saveBlogPost,
  saveCoupon,
  saveMarketingBanner,
  deleteManagedPage,
  deleteManagedPageMedia,
  saveManagedPage,
  saveManagedPageMedia,
} from "@/services/admin/mutations";

import type { ActionResult } from "./types";

function parseCheckbox(value: FormDataEntryValue | null) {
  return value === "on" || value === "true";
}

export async function saveMarketingBannerAction(formData: FormData): Promise<ActionResult> {
  const { userId, session } = await ensureAdminAction();
  const role = (session as { user?: { role?: string | null } } | null)?.user?.role ?? null;
  ensureRoleAccess(role, ["ADMIN", "CONTENT_MANAGER"]);

  const raw = Object.fromEntries(formData);
  const parsed = marketingBannerSchema.safeParse({
    ...raw,
    isActive: parseCheckbox(formData.get("isActive")),
  });

  if (!parsed.success) {
    return { success: false, errors: parsed.error.flatten().fieldErrors };
  }

  await saveMarketingBanner({
    ...parsed.data,
    isActive: parsed.data.isActive ?? false,
  });

  await createAuditLog({
    actorUserId: userId,
    targetType: "marketing_banner",
    targetId: parsed.data.id ?? parsed.data.title,
    action: parsed.data.id ? "update" : "create",
    summary: `بنر «${parsed.data.title}» ذخیره شد.`,
  });

  revalidateAdminSurface();
  revalidateStorefrontContent();
  return { success: true };
}

export async function deleteMarketingBannerAction(formData: FormData): Promise<void> {
  const { userId, session } = await ensureAdminAction();
  const role = (session as { user?: { role?: string | null } } | null)?.user?.role ?? null;
  ensureRoleAccess(role, ["ADMIN", "CONTENT_MANAGER"]);

  const id = formData.get("id");
  if (!id || typeof id !== "string") {
    throw new Error("شناسه بنر نامعتبر است.");
  }

  await deleteMarketingBanner(id);
  await createAuditLog({
    actorUserId: userId,
    targetType: "marketing_banner",
    targetId: id,
    action: "delete",
    summary: "یک بنر مارکتینگ حذف شد.",
  });
  revalidateAdminSurface();
  revalidateStorefrontContent();
}

export async function saveBlogCategoryAction(formData: FormData): Promise<ActionResult> {
  const { userId, session } = await ensureAdminAction();
  const role = (session as { user?: { role?: string | null } } | null)?.user?.role ?? null;
  ensureRoleAccess(role, ["ADMIN", "CONTENT_MANAGER"]);

  const raw = Object.fromEntries(formData);
  const parsed = blogCategorySchema.safeParse({
    ...raw,
    sortOrder: raw.sortOrder ? Number(raw.sortOrder) : undefined,
    isActive: parseCheckbox(formData.get("isActive")),
  });

  if (!parsed.success) {
    return { success: false, errors: parsed.error.flatten().fieldErrors };
  }

  await saveBlogCategory({
    ...parsed.data,
    isActive: parsed.data.isActive ?? false,
  });

  await createAuditLog({
    actorUserId: userId,
    targetType: "blog_category",
    targetId: parsed.data.id ?? parsed.data.slug,
    action: parsed.data.id ? "update" : "create",
    summary: `دسته مجله «${parsed.data.title}» ذخیره شد.`,
  });

  revalidateAdminSurface();
  revalidateStorefrontContent();
  return { success: true };
}

export async function saveBlogPostAction(formData: FormData): Promise<ActionResult> {
  const { userId, session } = await ensureAdminAction();
  const role = (session as { user?: { role?: string | null } } | null)?.user?.role ?? null;
  ensureRoleAccess(role, ["ADMIN", "CONTENT_MANAGER"]);

  const raw = Object.fromEntries(formData);
  const parsed = blogPostSchema.safeParse({
    ...raw,
    readMinutes: raw.readMinutes ? Number(raw.readMinutes) : undefined,
    sortOrder: raw.sortOrder ? Number(raw.sortOrder) : undefined,
    isFeatured: parseCheckbox(formData.get("isFeatured")),
    tags: formData.get("tags"),
    faqItems: formData.get("faqItems"),
    relatedProductSlugs: formData.getAll("relatedProductSlugs"),
    authorId: raw.authorId || undefined,
  });

  if (!parsed.success) {
    return { success: false, errors: parsed.error.flatten().fieldErrors };
  }

  await saveBlogPost(parsed.data);

  await createAuditLog({
    actorUserId: userId,
    targetType: "blog_post",
    targetId: parsed.data.id ?? parsed.data.slug,
    action: parsed.data.id ? "update" : "create",
    summary: `مقاله «${parsed.data.title}» ذخیره شد.`,
  });

  revalidateAdminSurface();
  revalidateStorefrontContent();
  return { success: true };
}

export async function archiveBlogPostAction(formData: FormData): Promise<void> {
  const { userId, session } = await ensureAdminAction();
  const role = (session as { user?: { role?: string | null } } | null)?.user?.role ?? null;
  ensureRoleAccess(role, ["ADMIN", "CONTENT_MANAGER"]);

  const id = formData.get("id");
  if (!id || typeof id !== "string") {
    throw new Error("شناسه مقاله نامعتبر است.");
  }

  await archiveBlogPost(id);
  await createAuditLog({
    actorUserId: userId,
    targetType: "blog_post",
    targetId: id,
    action: "archive",
    summary: "یک مقاله مجله آرشیو شد.",
  });
  revalidateAdminSurface();
  revalidateStorefrontContent();
}

export async function saveManagedPageAction(formData: FormData): Promise<ActionResult> {
  const { userId, session } = await ensureAdminAction();
  const role = (session as { user?: { role?: string | null } } | null)?.user?.role ?? null;
  ensureRoleAccess(role, ["ADMIN", "CONTENT_MANAGER"]);
  const raw = Object.fromEntries(formData);
  const parsed = managedPageSchema.safeParse({
    ...raw,
    noIndex: parseCheckbox(formData.get("noIndex")),
    faqEnabled: parseCheckbox(formData.get("faqEnabled")),
    videoEnabled: parseCheckbox(formData.get("videoEnabled")),
    audioEnabled: parseCheckbox(formData.get("audioEnabled")),
    faqItems: raw.faqItems ?? "[]",
    contentUpdatedAt: raw.contentUpdatedAt || undefined,
  });
  if (!parsed.success) return { success: false, errors: parsed.error.flatten().fieldErrors };
  await saveManagedPage({
    ...parsed.data,
    noIndex: parsed.data.noIndex ?? false,
    faqEnabled: parsed.data.faqEnabled ?? true,
    videoEnabled: parsed.data.videoEnabled ?? true,
    audioEnabled: parsed.data.audioEnabled ?? true,
    faqItems: parsed.data.faqItems,
  });
  await createAuditLog({ actorUserId: userId, targetType: "managed_page", targetId: parsed.data.id ?? parsed.data.pageKey, action: parsed.data.id ? "update" : "create", summary: `صفحه «${parsed.data.pageKey}» ذخیره شد.` });
  revalidateAdminSurface();
  revalidateStorefrontContent();
  return { success: true };
}

export async function deleteManagedPageAction(formData: FormData): Promise<void> {
  const { userId, session } = await ensureAdminAction();
  const role = (session as { user?: { role?: string | null } } | null)?.user?.role ?? null;
  ensureRoleAccess(role, ["ADMIN", "CONTENT_MANAGER"]);
  const id = formData.get("id");
  if (typeof id !== "string" || !id) throw new Error("شناسه صفحه نامعتبر است.");
  await deleteManagedPage(id);
  await createAuditLog({ actorUserId: userId, targetType: "managed_page", targetId: id, action: "delete", summary: "یک صفحه محتوایی حذف شد." });
  revalidateAdminSurface();
  revalidateStorefrontContent();
}

export async function saveManagedPageMediaAction(formData: FormData): Promise<ActionResult> {
  const { userId, session } = await ensureAdminAction();
  const role = (session as { user?: { role?: string | null } } | null)?.user?.role ?? null;
  ensureRoleAccess(role, ["ADMIN", "CONTENT_MANAGER"]);
  const raw = Object.fromEntries(formData);
  const parsed = managedPageMediaSchema.safeParse({
    ...raw,
    durationSeconds: raw.durationSeconds ? Number(raw.durationSeconds) : undefined,
    sortOrder: raw.sortOrder ? Number(raw.sortOrder) : undefined,
    isVisible: parseCheckbox(formData.get("isVisible")),
  });
  if (!parsed.success) return { success: false, errors: parsed.error.flatten().fieldErrors };
  await saveManagedPageMedia({ ...parsed.data, isVisible: parsed.data.isVisible ?? false });
  await createAuditLog({ actorUserId: userId, targetType: "managed_page_media", targetId: parsed.data.id ?? parsed.data.title, action: parsed.data.id ? "update" : "create", summary: `رسانه «${parsed.data.title}» ذخیره شد.` });
  revalidateAdminSurface();
  revalidateStorefrontContent();
  return { success: true };
}

export async function deleteManagedPageMediaAction(formData: FormData): Promise<void> {
  const { userId, session } = await ensureAdminAction();
  const role = (session as { user?: { role?: string | null } } | null)?.user?.role ?? null;
  ensureRoleAccess(role, ["ADMIN", "CONTENT_MANAGER"]);
  const id = formData.get("id");
  if (typeof id !== "string" || !id) throw new Error("شناسه رسانه نامعتبر است.");
  await deleteManagedPageMedia(id);
  await createAuditLog({ actorUserId: userId, targetType: "managed_page_media", targetId: id, action: "delete", summary: "یک رسانه صفحه حذف شد." });
  revalidateAdminSurface();
  revalidateStorefrontContent();
}

export async function saveCouponAction(formData: FormData): Promise<ActionResult> {
  const { userId, session } = await ensureAdminAction();
  const role = (session as { user?: { role?: string | null } } | null)?.user?.role ?? null;
  ensureRoleAccess(role, ["ADMIN", "CONTENT_MANAGER", "OPERATIONS_MANAGER"]);

  const raw = Object.fromEntries(formData);
  const parsed = couponSchema.safeParse({
    ...raw,
    amount: raw.amount ? Number(raw.amount) : undefined,
    minOrderAmount: raw.minOrderAmount ? Number(raw.minOrderAmount) : undefined,
    maxDiscountAmount: raw.maxDiscountAmount ? Number(raw.maxDiscountAmount) : undefined,
    usageLimit: raw.usageLimit ? Number(raw.usageLimit) : undefined,
    isActive: parseCheckbox(formData.get("isActive")),
  });

  if (!parsed.success) {
    return { success: false, errors: parsed.error.flatten().fieldErrors };
  }

  await saveCoupon({
    ...parsed.data,
    isActive: parsed.data.isActive ?? false,
  });

  await createAuditLog({
    actorUserId: userId,
    targetType: "coupon",
    targetId: parsed.data.id ?? parsed.data.code,
    action: parsed.data.id ? "update" : "create",
    summary: `کد تخفیف «${parsed.data.code.toUpperCase()}» ذخیره شد.`,
  });

  revalidateAdminSurface();
  revalidateStorefrontProduct({});
  return { success: true };
}

export async function deleteCouponAction(formData: FormData): Promise<void> {
  const { userId, session } = await ensureAdminAction();
  const role = (session as { user?: { role?: string | null } } | null)?.user?.role ?? null;
  ensureRoleAccess(role, ["ADMIN", "CONTENT_MANAGER", "OPERATIONS_MANAGER"]);

  const id = formData.get("id");
  if (!id || typeof id !== "string") {
    throw new Error("شناسه کد تخفیف نامعتبر است.");
  }

  await deleteCoupon(id);
  await createAuditLog({
    actorUserId: userId,
    targetType: "coupon",
    targetId: id,
    action: "delete",
    summary: "یک کد تخفیف حذف شد.",
  });
  revalidateAdminSurface();
  revalidateStorefrontProduct({});
}
