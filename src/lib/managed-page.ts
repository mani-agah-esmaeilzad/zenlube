import prisma from "@/lib/prisma";
import type { Metadata } from "next";
import { safeAbsoluteImageUrl } from "@/lib/local-assets";
import { SITE_URL } from "@/lib/seo";

export async function getManagedPage(pageKey: string) {
  try {
    return await prisma.managedPage.findUnique({
      where: { pageKey },
      include: {
        faqs: { where: { isVisible: true }, orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] },
        media: { where: { isVisible: true }, orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] },
      },
    });
  } catch {
    // Keep existing storefront pages available during a rolling deploy before the migration is applied.
    return null;
  }
}

export async function applyManagedPageMetadata(pageKey: string, fallback: Metadata): Promise<Metadata> {
  let page;
  try {
    page = await prisma.managedPage.findUnique({ where: { pageKey } });
  } catch {
    return fallback;
  }
  if (!page) return fallback;
  const title = page.title || fallback.title;
  const description = page.description || fallback.description;
  const image = safeAbsoluteImageUrl(page.shareImageUrl, SITE_URL);
  return {
    ...fallback,
    ...(title ? { title } : {}),
    ...(description ? { description } : {}),
    ...(page.canonicalUrl ? { alternates: { ...(fallback.alternates ?? {}), canonical: page.canonicalUrl } } : {}),
    ...(page.noIndex ? { robots: { index: false, follow: true } } : {}),
    ...(image ? { openGraph: { ...(fallback.openGraph ?? {}), images: [{ url: image, alt: page.shareImageAlt || String(title ?? "Oilbar") }] }, twitter: { ...(fallback.twitter ?? {}), images: [image], card: "summary_large_image" as const } } : {}),
  };
}

export function parseManagedSchema(value: string | null | undefined): Record<string, unknown> | Array<unknown> | null {
  if (!value) return null;
  try {
    const parsed: unknown = JSON.parse(value);
    return parsed && typeof parsed === "object" ? parsed as Record<string, unknown> | Array<unknown> : null;
  } catch {
    return null;
  }
}

/** Conservative HTML cleanup for trusted admin-authored rich content. */
export function sanitizeManagedHtml(value: string | null | undefined) {
  if (!value) return "";
  return value
    .replace(/<(script|style|iframe|object|embed|form|input|button|textarea|select)\b[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<\/?(script|style|iframe|object|embed|form|input|button|textarea|select)[^>]*>/gi, "")
    .replace(/\s+on[a-z-]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/\s+(href|src)\s*=\s*("\s*javascript:[^"]*"|'\s*javascript:[^']*'|\s*javascript:[^\s>]+)/gi, "")
    .trim();
}

export function getManagedEmbedUrl(sourceUrl: string | null | undefined) {
  if (!sourceUrl) return null;
  try {
    const url = new URL(sourceUrl);
    const host = url.hostname.replace(/^www\./, "").toLowerCase();
    if (host === "youtu.be") {
      const id = url.pathname.split("/").filter(Boolean)[0];
      return id ? `https://www.youtube.com/embed/${encodeURIComponent(id)}` : null;
    }
    if (host.endsWith("youtube.com")) {
      const id = url.searchParams.get("v") ?? url.pathname.split("/").filter(Boolean).at(-1);
      return id ? `https://www.youtube.com/embed/${encodeURIComponent(id)}` : null;
    }
    if (host.endsWith("aparat.com")) {
      const parts = url.pathname.split("/").filter(Boolean);
      const id = parts.at(-1);
      return id ? `https://www.aparat.com/video/video/embed/videohash/${encodeURIComponent(id)}` : null;
    }
  } catch {
    return null;
  }
  return null;
}

export function formatMediaDuration(seconds: number | null | undefined) {
  if (!seconds || seconds < 1) return null;
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return `${minutes.toLocaleString("fa-IR")} دقیقه و ${remainder.toLocaleString("fa-IR")} ثانیه`;
}
