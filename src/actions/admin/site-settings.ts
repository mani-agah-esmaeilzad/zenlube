"use server";

import { ensureAdminAction, ensureRoleAccess } from "@/lib/auth";
import { createAuditLog } from "@/lib/admin-audit";
import { revalidateAdminSurface, revalidateStorefrontContent } from "@/lib/storefront-revalidate";
import { siteSettingSchema } from "@/lib/validators";
import { authorSchema } from "@/lib/validators";
import { homepageBlockSchema } from "@/lib/validators";
import { trackingIntegrationSchema, schemaConfigSchema, seoPageOverrideSchema, redirectManagementSchema } from "@/lib/validators";
import { deleteAuthor, saveAuthor, deleteHomepageBlock, saveHomepageBlock } from "@/services/admin/mutations";
import prisma from "@/lib/prisma";
import type { ActionResult } from "./types";

export async function saveSiteSettingAction(formData: FormData): Promise<ActionResult> {
  const { userId, session } = await ensureAdminAction();
  const role = (session as { user?: { role?: string | null } } | null)?.user?.role ?? null;
  ensureRoleAccess(role, ["ADMIN"]);
  const parsed = siteSettingSchema.safeParse({ key: formData.get("key"), value: formData.get("value") });
  if (!parsed.success) return { success: false, errors: parsed.error.flatten().fieldErrors };
  if (parsed.data.key === "seo.robots") {
    const lines = parsed.data.value.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
    const invalid = lines.some((line) => !/^(user-agent|allow|disallow|sitemap|host):\s*.+$/i.test(line));
    const sitemap = lines.find((line) => /^sitemap:/i.test(line))?.replace(/^sitemap:\s*/i, "");
    if (invalid || (sitemap && !/^https:\/\//i.test(sitemap))) return { success: false, message: "robots.txt شامل دستور نامعتبر یا sitemap بدون HTTPS است." };
  }
  if (parsed.data.key === "seo.llms" && !parsed.data.value.trim()) return { success: false, message: "llms.txt نمی‌تواند خالی باشد." };
  await prisma.siteSettingVersion.create({ data: { settingKey: parsed.data.key, value: parsed.data.value, editorId: userId } });
  await prisma.siteSetting.upsert({ where: { key: parsed.data.key }, update: { value: parsed.data.value }, create: { key: parsed.data.key, value: parsed.data.value, group: parsed.data.key.split(".")[0], isPublic: parsed.data.key === "seo.robots" || parsed.data.key === "seo.llms" } });
  await createAuditLog({ actorUserId: userId, targetType: "site_setting", targetId: parsed.data.key, action: "update", summary: `تنظیم «${parsed.data.key}» ذخیره شد.` });
  revalidateAdminSurface();
  revalidateStorefrontContent();
  return { success: true };
}

export async function restoreSiteSettingAction(formData: FormData): Promise<ActionResult> {
  const { userId, session } = await ensureAdminAction();
  const role = (session as { user?: { role?: string | null } } | null)?.user?.role ?? null;
  ensureRoleAccess(role, ["ADMIN"]);
  const key = String(formData.get("key") ?? "").trim();
  const versionId = String(formData.get("versionId") ?? "").trim();
  if (!key || !versionId) return { success: false, message: "نسخه انتخاب نشده است." };
  const version = await prisma.siteSettingVersion.findFirst({ where: { id: versionId, settingKey: key } });
  if (!version) return { success: false, message: "نسخه پیدا نشد." };
  await prisma.siteSettingVersion.create({ data: { settingKey: key, value: version.value, editorId: userId } });
  await prisma.siteSetting.update({ where: { key }, data: { value: version.value } });
  await createAuditLog({ actorUserId: userId, targetType: "site_setting", targetId: key, action: "restore", summary: `نسخه قبلی «${key}» بازگردانی شد.` });
  revalidateAdminSurface();
  revalidateStorefrontContent();
  return { success: true };
}

export async function saveSchemaConfigAction(formData: FormData): Promise<ActionResult> {
  const { userId, session } = await ensureAdminAction();
  const role = (session as { user?: { role?: string | null } } | null)?.user?.role ?? null;
  ensureRoleAccess(role, ["ADMIN"]);
  const parsed = schemaConfigSchema.safeParse({ pageType: formData.get("pageType"), isEnabled: formData.get("isEnabled") !== "off", settings: String(formData.get("settings") ?? "{}"), requiredFieldsHint: formData.get("requiredFieldsHint") });
  if (!parsed.success) return { success: false, errors: parsed.error.flatten().fieldErrors };
  await prisma.seoSchemaConfig.upsert({ where: { pageType: parsed.data.pageType }, update: { isEnabled: parsed.data.isEnabled, settings: JSON.parse(parsed.data.settings), requiredFieldsHint: parsed.data.requiredFieldsHint || null }, create: { pageType: parsed.data.pageType, isEnabled: parsed.data.isEnabled, settings: JSON.parse(parsed.data.settings), requiredFieldsHint: parsed.data.requiredFieldsHint || null } });
  await createAuditLog({ actorUserId: userId, targetType: "seo_schema_config", targetId: parsed.data.pageType, action: "update", summary: `تنظیم اسکیما برای ${parsed.data.pageType} ذخیره شد.` });
  revalidateAdminSurface(); revalidateStorefrontContent();
  return { success: true };
}

export async function saveSeoPageOverrideAction(formData: FormData): Promise<ActionResult> {
  const { userId, session } = await ensureAdminAction();
  const role = (session as { user?: { role?: string | null } } | null)?.user?.role ?? null;
  ensureRoleAccess(role, ["ADMIN", "CONTENT_MANAGER"]);
  const parsed = seoPageOverrideSchema.safeParse({ pageKey: formData.get("pageKey"), pageType: formData.get("pageType"), inherit: formData.get("inherit") === "on", isEnabled: formData.get("isEnabled") !== "off", settings: formData.get("settings") || undefined, customJson: formData.get("customJson") || undefined });
  if (!parsed.success) return { success: false, errors: parsed.error.flatten().fieldErrors };
  await prisma.seoPageOverride.upsert({ where: { pageKey: parsed.data.pageKey }, update: { pageType: parsed.data.pageType, inherit: parsed.data.inherit, isEnabled: parsed.data.isEnabled, settings: parsed.data.settings ? JSON.parse(parsed.data.settings) : null, customJson: parsed.data.customJson || null }, create: { pageKey: parsed.data.pageKey, pageType: parsed.data.pageType, inherit: parsed.data.inherit, isEnabled: parsed.data.isEnabled, settings: parsed.data.settings ? JSON.parse(parsed.data.settings) : null, customJson: parsed.data.customJson || null } });
  await createAuditLog({ actorUserId: userId, targetType: "seo_page_override", targetId: parsed.data.pageKey, action: "update", summary: `override اسکیما برای ${parsed.data.pageKey} ذخیره شد.` });
  revalidateAdminSurface(); revalidateStorefrontContent();
  return { success: true };
}

export async function saveTrackingIntegrationAction(formData: FormData): Promise<ActionResult> {
  const { userId, session } = await ensureAdminAction();
  const role = (session as { user?: { role?: string | null } } | null)?.user?.role ?? null;
  ensureRoleAccess(role, ["ADMIN"]);
  const parsed = trackingIntegrationSchema.safeParse({ ...Object.fromEntries(formData), consentRequired: formData.get("consentRequired") !== "off", isActive: formData.get("isActive") === "on" });
  if (!parsed.success) return { success: false, errors: parsed.error.flatten().fieldErrors };
  if (parsed.data.type === "CUSTOM_SCRIPT" && !parsed.data.code) return { success: false, message: "کد اسکریپت سفارشی الزامی است." };
  await prisma.trackingIntegration.upsert({ where: { id: parsed.data.id ?? "__new__" }, update: { name: parsed.data.name, description: parsed.data.description || null, type: parsed.data.type, trackingId: parsed.data.trackingId || null, code: parsed.data.code || null, location: parsed.data.location, pageTarget: parsed.data.pageTarget, consentRequired: parsed.data.consentRequired ?? true, consentCategory: parsed.data.consentCategory ?? "analytics", isActive: parsed.data.isActive ?? false }, create: { name: parsed.data.name, description: parsed.data.description || null, type: parsed.data.type, trackingId: parsed.data.trackingId || null, code: parsed.data.code || null, location: parsed.data.location, pageTarget: parsed.data.pageTarget, consentRequired: parsed.data.consentRequired ?? true, consentCategory: parsed.data.consentCategory ?? "analytics", isActive: parsed.data.isActive ?? false } });
  await createAuditLog({ actorUserId: userId, targetType: "tracking_integration", targetId: parsed.data.id ?? parsed.data.name, action: "update", summary: `اتصال رهگیری «${parsed.data.name}» ذخیره شد.` });
  revalidateAdminSurface(); revalidateStorefrontContent();
  return { success: true };
}

export async function deleteTrackingIntegrationAction(formData: FormData) {
  const { userId, session } = await ensureAdminAction();
  const role = (session as { user?: { role?: string | null } } | null)?.user?.role ?? null;
  ensureRoleAccess(role, ["ADMIN"]);
  const id = String(formData.get("id") ?? "");
  await prisma.trackingIntegration.delete({ where: { id } });
  await createAuditLog({ actorUserId: userId, targetType: "tracking_integration", targetId: id, action: "delete", summary: "اتصال رهگیری حذف شد." });
  revalidateAdminSurface(); revalidateStorefrontContent();
}

export async function saveSeoRedirectAction(formData: FormData): Promise<ActionResult> {
  const { userId, session } = await ensureAdminAction();
  const role = (session as { user?: { role?: string | null } } | null)?.user?.role ?? null;
  ensureRoleAccess(role, ["ADMIN"]);
  const parsed = redirectManagementSchema.safeParse({ id: formData.get("id") || undefined, sourcePath: formData.get("sourcePath"), destinationPath: formData.get("destinationPath"), statusCode: String(formData.get("statusCode") ?? "301"), description: formData.get("description"), isActive: formData.get("isActive") !== "off" });
  if (!parsed.success) return { success: false, errors: parsed.error.flatten().fieldErrors };
  const chain = await detectRedirectChain(parsed.data.sourcePath, parsed.data.destinationPath, parsed.data.id);
  if (chain.length) return { success: false, message: `زنجیره یا حلقه ریدایرکت شناسایی شد: ${chain.join(" ← ")}` };
  const data = { sourcePath: parsed.data.sourcePath, destinationPath: parsed.data.destinationPath, statusCode: Number(parsed.data.statusCode), description: parsed.data.description || null, isActive: parsed.data.isActive ?? true };
  if (parsed.data.id) await prisma.seoRedirect.update({ where: { id: parsed.data.id }, data });
  else await prisma.seoRedirect.upsert({ where: { sourcePath: parsed.data.sourcePath }, update: data, create: data });
  await createAuditLog({ actorUserId: userId, targetType: "seo_redirect", targetId: parsed.data.sourcePath, action: "update", summary: `ریدایرکت «${parsed.data.sourcePath}» ذخیره شد.` });
  revalidateAdminSurface();
  return { success: true };
}

export async function testSeoRedirectAction(formData: FormData): Promise<ActionResult> {
  const id = String(formData.get("id") ?? "");
  const row = await prisma.seoRedirect.findUnique({ where: { id } });
  if (!row) return { success: false, message: "ریدایرکت پیدا نشد." };
  const chain = await detectRedirectChain(row.sourcePath, row.destinationPath, row.id);
  return { success: chain.length === 0, message: chain.length ? `حلقه/زنجیره: ${chain.join(" ← ")}` : "ریدایرکت از نظر حلقه و مقصد امن است." };
}

export async function bulkDeleteSeoRedirectsAction(formData: FormData) {
  const { userId, session } = await ensureAdminAction();
  const role = (session as { user?: { role?: string | null } } | null)?.user?.role ?? null;
  ensureRoleAccess(role, ["ADMIN"]);
  const ids = formData.getAll("ids").map(String).filter(Boolean);
  if (ids.length) await prisma.seoRedirect.deleteMany({ where: { id: { in: ids } } });
  await createAuditLog({ actorUserId: userId, targetType: "seo_redirect", targetId: ids.join(","), action: "bulk_delete", summary: `${ids.length} ریدایرکت حذف شد.` });
  revalidateAdminSurface();
}

export async function importSeoRedirectsAction(formData: FormData): Promise<ActionResult> {
  const { userId, session } = await ensureAdminAction();
  const role = (session as { user?: { role?: string | null } } | null)?.user?.role ?? null;
  ensureRoleAccess(role, ["ADMIN"]);
  const csv = String(formData.get("csv") ?? "");
  const lines = csv.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  let imported = 0;
  for (const [index, line] of lines.entries()) {
    if (index === 0 && line.toLowerCase().includes("source")) continue;
    const cells = line.split(",").map((cell) => cell.trim().replace(/^"|"$/g, ""));
    const parsed = redirectManagementSchema.safeParse({ sourcePath: cells[0], destinationPath: cells[1], statusCode: cells[2] || "301", isActive: cells[3] !== "false", description: cells.slice(4).join(",") });
    if (!parsed.success) continue;
    const chain = await detectRedirectChain(parsed.data.sourcePath, parsed.data.destinationPath);
    if (chain.length) continue;
    await prisma.seoRedirect.upsert({ where: { sourcePath: parsed.data.sourcePath }, update: { destinationPath: parsed.data.destinationPath, statusCode: Number(parsed.data.statusCode), description: parsed.data.description || null, isActive: parsed.data.isActive ?? true }, create: { sourcePath: parsed.data.sourcePath, destinationPath: parsed.data.destinationPath, statusCode: Number(parsed.data.statusCode), description: parsed.data.description || null, isActive: parsed.data.isActive ?? true } });
    imported += 1;
  }
  await createAuditLog({ actorUserId: userId, targetType: "seo_redirect", targetId: "csv", action: "import", summary: `${imported} ریدایرکت از CSV وارد شد.` });
  revalidateAdminSurface();
  return { success: true, message: `${imported} ریدایرکت وارد شد.` };
}

async function detectRedirectChain(sourcePath: string, destinationPath: string, ignoreId?: string) {
  const rows = await prisma.seoRedirect.findMany({ where: { isActive: true, ...(ignoreId ? { NOT: { id: ignoreId } } : {}) }, select: { sourcePath: true, destinationPath: true }, take: 10000 });
  const map = new Map(rows.map((row) => [row.sourcePath, row.destinationPath]));
  const visited = new Set<string>([sourcePath]);
  let current = destinationPath;
  const chain: string[] = [];
  for (let index = 0; index < 20; index += 1) {
    const next = map.get(current);
    if (!next) return chain;
    chain.push(current);
    if (visited.has(current)) return chain;
    visited.add(current);
    current = next;
  }
  return chain;
}

export async function regenerateSitemapAction() {
  const { userId, session } = await ensureAdminAction();
  const role = (session as { user?: { role?: string | null } } | null)?.user?.role ?? null;
  ensureRoleAccess(role, ["ADMIN"]);
  await prisma.siteSetting.upsert({ where: { key: "seo.sitemap.regeneratedAt" }, update: { value: new Date().toISOString() }, create: { key: "seo.sitemap.regeneratedAt", value: new Date().toISOString(), group: "seo" } });
  await createAuditLog({ actorUserId: userId, targetType: "sitemap", targetId: "sitemap.xml", action: "regenerate", summary: "sitemap بازسازی شد." });
  revalidateAdminSurface(); revalidateStorefrontContent();
}

export async function deleteSeoRedirectAction(formData: FormData) {
  const { userId, session } = await ensureAdminAction();
  const role = (session as { user?: { role?: string | null } } | null)?.user?.role ?? null;
  ensureRoleAccess(role, ["ADMIN"]);
  const id = String(formData.get("id") ?? "");
  if (!id) throw new Error("شناسه ریدایرکت نامعتبر است.");
  await prisma.seoRedirect.delete({ where: { id } });
  await createAuditLog({ actorUserId: userId, targetType: "seo_redirect", targetId: id, action: "delete", summary: "ریدایرکت حذف شد." });
  revalidateAdminSurface();
}

export async function saveAuthorAction(formData: FormData): Promise<ActionResult> {
  const { userId, session } = await ensureAdminAction();
  const role = (session as { user?: { role?: string | null } } | null)?.user?.role ?? null;
  ensureRoleAccess(role, ["ADMIN", "CONTENT_MANAGER"]);
  const raw = Object.fromEntries(formData);
  const parsed = authorSchema.safeParse({ ...raw, expertise: raw.expertise ?? "", noIndex: raw.noIndex === "on", isActive: raw.isActive !== "off" });
  if (!parsed.success) return { success: false, errors: parsed.error.flatten().fieldErrors };
  await saveAuthor({ ...parsed.data, socialLinks: parsed.data.socialLinks ? JSON.parse(parsed.data.socialLinks) : null, noIndex: parsed.data.noIndex ?? false, isActive: parsed.data.isActive ?? true });
  await createAuditLog({ actorUserId: userId, targetType: "author", targetId: parsed.data.id ?? parsed.data.slug, action: parsed.data.id ? "update" : "create", summary: `نویسنده «${parsed.data.fullName}» ذخیره شد.` });
  revalidateAdminSurface();
  revalidateStorefrontContent();
  return { success: true };
}

export async function deleteAuthorAction(formData: FormData) {
  const { userId, session } = await ensureAdminAction();
  const role = (session as { user?: { role?: string | null } } | null)?.user?.role ?? null;
  ensureRoleAccess(role, ["ADMIN", "CONTENT_MANAGER"]);
  const id = String(formData.get("id") ?? "");
  const replacementId = String(formData.get("replacementId") ?? "") || undefined;
  await deleteAuthor(id, replacementId);
  await createAuditLog({ actorUserId: userId, targetType: "author", targetId: id, action: "delete", summary: "نویسنده حذف شد." });
  revalidateAdminSurface();
}

export async function saveHomepageBlockAction(formData: FormData): Promise<ActionResult> {
  const { userId, session } = await ensureAdminAction();
  const role = (session as { user?: { role?: string | null } } | null)?.user?.role ?? null;
  ensureRoleAccess(role, ["ADMIN", "CONTENT_MANAGER"]);
  const raw = Object.fromEntries(formData);
  const parsed = homepageBlockSchema.safeParse({ ...raw, sortOrder: raw.sortOrder ? Number(raw.sortOrder) : undefined, isActive: raw.isActive !== "off", desktopVisible: raw.desktopVisible !== "off", mobileVisible: raw.mobileVisible !== "off", status: raw.status || "PUBLISHED" });
  if (!parsed.success) return { success: false, errors: parsed.error.flatten().fieldErrors };
  const existingSettings = (() => { try { return raw.settings ? JSON.parse(String(raw.settings)) : {}; } catch { return {}; } })();
  const widgetSettings = { ...(parsed.data.type === "VEHICLE_SEARCH" ? { title: raw.widgetTitle || null, subtitle: raw.widgetSubtitle || null, buttonText: raw.widgetButtonText || null, backgroundImage: raw.widgetBackground || null, illustration: raw.widgetIllustration || null, featuredVehicles: String(raw.featuredVehicles || "").split(",").map((v) => v.trim()).filter(Boolean) } : {}) };
  const saved = await saveHomepageBlock({ ...parsed.data, settings: JSON.stringify({ ...existingSettings, ...widgetSettings }), isActive: parsed.data.isActive ?? true, desktopVisible: parsed.data.desktopVisible ?? true, mobileVisible: parsed.data.mobileVisible ?? true, status: parsed.data.status ?? "PUBLISHED", selectionMode: parsed.data.selectionMode ?? "MANUAL", displayLimit: parsed.data.displayLimit ?? 8, buttonLabel: parsed.data.buttonLabel, buttonHref: parsed.data.buttonHref });
  await prisma.homepageBlockRevision.create({ data: { blockId: saved.id, snapshot: saved as unknown as object, editorId: userId } });
  await createAuditLog({ actorUserId: userId, targetType: "homepage_block", targetId: parsed.data.id ?? parsed.data.type, action: parsed.data.id ? "update" : "create", summary: "بلوک صفحه اصلی ذخیره شد." });
  revalidateAdminSurface();
  revalidateStorefrontContent();
  return { success: true };
}

export async function reorderHomepageBlocksAction(formData: FormData) {
  const { userId, session } = await ensureAdminAction();
  const role = (session as { user?: { role?: string | null } } | null)?.user?.role ?? null;
  ensureRoleAccess(role, ["ADMIN", "CONTENT_MANAGER"]);
  const ids = formData.getAll("blockIds").map(String).filter(Boolean);
  await prisma.$transaction(ids.map((id, index) => prisma.homepageBlock.update({ where: { id }, data: { sortOrder: index } })));
  await createAuditLog({ actorUserId: userId, targetType: "homepage", targetId: "layout", action: "reorder", summary: "ترتیب صفحه اصلی تغییر کرد." });
  revalidateAdminSurface(); revalidateStorefrontContent();
}

export async function duplicateHomepageBlockAction(formData: FormData) {
  const { userId, session } = await ensureAdminAction();
  const role = (session as { user?: { role?: string | null } } | null)?.user?.role ?? null;
  ensureRoleAccess(role, ["ADMIN", "CONTENT_MANAGER"]);
  const id = String(formData.get("id") ?? "");
  const source = await prisma.homepageBlock.findUnique({ where: { id } });
  if (!source) return;
  const copy = await prisma.homepageBlock.create({ data: { type: source.type, title: source.title ? `${source.title} (کپی)` : null, description: source.description, imageUrl: source.imageUrl, imageAlt: source.imageAlt, imageTitle: source.imageTitle, settings: source.settings ?? undefined, buttonLabel: source.buttonLabel, buttonHref: source.buttonHref, selectionMode: source.selectionMode, displayLimit: source.displayLimit, sortOrder: source.sortOrder + 1, isActive: false, desktopVisible: source.desktopVisible, mobileVisible: source.mobileVisible, status: "DRAFT" } });
  await prisma.homepageBlockRevision.create({ data: { blockId: copy.id, snapshot: copy as unknown as object, editorId: userId } });
  revalidateAdminSurface();
}

export async function restoreHomepageBlockAction(formData: FormData) {
  const { userId, session } = await ensureAdminAction();
  const role = (session as { user?: { role?: string | null } } | null)?.user?.role ?? null;
  ensureRoleAccess(role, ["ADMIN", "CONTENT_MANAGER"]);
  const blockId = String(formData.get("blockId") ?? "");
  const revisionId = String(formData.get("revisionId") ?? "");
  const revision = await prisma.homepageBlockRevision.findFirst({ where: { id: revisionId, blockId } });
  if (!revision || !revision.snapshot || typeof revision.snapshot !== "object") return;
  const snapshot = revision.snapshot as Record<string, unknown>;
  await prisma.homepageBlock.update({ where: { id: blockId }, data: { title: typeof snapshot.title === "string" ? snapshot.title : null, description: typeof snapshot.description === "string" ? snapshot.description : null, imageUrl: typeof snapshot.imageUrl === "string" ? snapshot.imageUrl : null, imageAlt: typeof snapshot.imageAlt === "string" ? snapshot.imageAlt : null, imageTitle: typeof snapshot.imageTitle === "string" ? snapshot.imageTitle : null, settings: snapshot.settings as object | undefined, buttonLabel: typeof snapshot.buttonLabel === "string" ? snapshot.buttonLabel : null, buttonHref: typeof snapshot.buttonHref === "string" ? snapshot.buttonHref : null, selectionMode: typeof snapshot.selectionMode === "string" ? snapshot.selectionMode : "MANUAL", displayLimit: typeof snapshot.displayLimit === "number" ? snapshot.displayLimit : 8, sortOrder: typeof snapshot.sortOrder === "number" ? snapshot.sortOrder : 0, isActive: Boolean(snapshot.isActive), desktopVisible: snapshot.desktopVisible !== false, mobileVisible: snapshot.mobileVisible !== false, status: snapshot.status === "PUBLISHED" ? "PUBLISHED" : "DRAFT" } });
  await createAuditLog({ actorUserId: userId, targetType: "homepage", targetId: blockId, action: "restore", summary: "نسخه قبلی بلوک صفحه اصلی بازگردانی شد." });
  revalidateAdminSurface(); revalidateStorefrontContent();
}

export async function deleteHomepageBlockAction(formData: FormData) {
  const { userId, session } = await ensureAdminAction();
  const role = (session as { user?: { role?: string | null } } | null)?.user?.role ?? null;
  ensureRoleAccess(role, ["ADMIN", "CONTENT_MANAGER"]);
  const id = String(formData.get("id") ?? "");
  await deleteHomepageBlock(id);
  await createAuditLog({ actorUserId: userId, targetType: "homepage_block", targetId: id, action: "delete", summary: "بلوک صفحه اصلی حذف شد." });
  revalidateAdminSurface();
  revalidateStorefrontContent();
}
