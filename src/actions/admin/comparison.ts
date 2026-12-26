"use server";
import { revalidatePath } from "next/cache";
import { ensureAdminAction, ensureRoleAccess } from "@/lib/auth";
import prisma from "@/lib/prisma";
import type { ActionResult } from "./types";
const text = (value: FormDataEntryValue | null) => String(value ?? "").trim();
async function admin() { const auth = await ensureAdminAction(); ensureRoleAccess((auth.session as { user?: { role?: string } } | null)?.user?.role, ["ADMIN", "CONTENT_MANAGER"]); }
function done() { revalidatePath("/admin"); revalidatePath("/cars-compare"); return { success: true } as ActionResult; }
export async function saveComparisonFieldAction(formData: FormData): Promise<ActionResult> { await admin(); const id = text(formData.get("id")); const key = text(formData.get("key")); const label = text(formData.get("label")); if (!key || !label) return { success: false, message: "کلید و عنوان فیلد الزامی است." }; const data = { key, label, unit: text(formData.get("unit")) || null, group: text(formData.get("group")) || null, source: text(formData.get("source")) || "technicalSpecs", displayOrder: Number(formData.get("displayOrder")) || 0, isVisible: formData.get("isVisible") !== "off" }; if (id) await prisma.vehicleComparisonField.update({ where: { id }, data }); else await prisma.vehicleComparisonField.upsert({ where: { key }, update: data, create: data }); return done(); }
export async function saveComparisonConfigAction(formData: FormData): Promise<ActionResult> { await admin(); const title = text(formData.get("title")) || "مقایسه خودروها"; const subtitle = text(formData.get("subtitle")) || null; const visibleCarSlugs = text(formData.get("visibleCarSlugs")).split(",").map((v) => v.trim()).filter(Boolean); await prisma.vehicleComparisonConfig.upsert({ where: { id: "default" }, update: { title, subtitle, visibleCarSlugs }, create: { id: "default", title, subtitle, visibleCarSlugs } }); return done(); }
