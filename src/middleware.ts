import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

import { config as appConfig } from "@/lib/config";
import {
  createTorobAttributionCookie,
  isValidTorobClickId,
  TOROB_ATTRIBUTION_COOKIE,
  TOROB_ATTRIBUTION_MAX_AGE_SECONDS,
} from "@/lib/torob-attribution";

async function adminMiddleware(request: NextRequest) {
    if (request.nextUrl.pathname.startsWith("/admin/login")) {
      return NextResponse.next();
    }

    const token = await getToken({ req: request, secret: appConfig.NEXTAUTH_SECRET });
    const role = token?.role;
    const adminExpiresAt = token?.adminExpiresAt;

    if (role === "ADMIN" && typeof adminExpiresAt === "number") {
      const now = Math.floor(Date.now() / 1000);
      if (adminExpiresAt < now) {
        const expiredUrl = new URL("/sign-in", appConfig.NEXT_PUBLIC_APP_URL);
        expiredUrl.searchParams.set("callbackUrl", request.nextUrl.pathname);
        expiredUrl.searchParams.set("reason", "admin-session-expired");
        return NextResponse.redirect(expiredUrl);
      }
    }

    if (role !== "ADMIN") {
      const signInUrl = new URL("/sign-in", appConfig.NEXT_PUBLIC_APP_URL);
      signInUrl.searchParams.set("callbackUrl", request.nextUrl.pathname);
      return NextResponse.redirect(signInUrl);
    }

    return NextResponse.next();
}

function escapeHtml(value: unknown, fallback: string) {
  return String(value || fallback).replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character] || character));
}

export async function middleware(request: NextRequest) {
  if (request.nextUrl.pathname === "/products/compare" || request.nextUrl.pathname === "/products/compare/") {
    return NextResponse.redirect(new URL(`/compare${request.nextUrl.search}`, "https://www.oilbar.ir"), 301);
  }
  if (request.nextUrl.pathname === "/products" || request.nextUrl.pathname === "/products/") {
    const brand = request.nextUrl.searchParams.get("brand")?.trim().toLowerCase();
    const hasMeaningfulFilter = ["category", "viscosity", "oilType", "volume", "minPrice", "maxPrice", "availability", "car", "q", "query"].some((key) => request.nextUrl.searchParams.has(key));
    const knownBrands = new Set(["aidlube", "bareliz", "fosser", "zado", "xado", "zic", "aisin", "caspian", "woofer", "persia-sign", "behtam", "motosel", "castrol"]);
    if (brand && knownBrands.has(brand) && !hasMeaningfulFilter) return NextResponse.redirect(new URL(`/brands/${encodeURIComponent(brand)}`, "https://www.oilbar.ir"), 301);
  }
  const routeMatch = request.nextUrl.pathname.match(/^\/(products|categories|brands|blog|cars|authors)\/([^/]+)\/?$/);
  if (routeMatch && !((routeMatch[1] === "products" || routeMatch[1] === "cars") && routeMatch[2] === "compare")) {
    const type = ({ products: "product", categories: "category", brands: "brand", blog: "article", cars: "car", authors: "author" } as const)[routeMatch[1] as "products" | "categories" | "brands" | "blog" | "cars" | "authors"];
    try {
      const check = await fetch(new URL(`/api/internal/route-exists?type=${type}&slug=${encodeURIComponent(routeMatch[2])}`, "http://127.0.0.1:3000"), { cache: "no-store" });
      if (check.status === 404) {
        const payload = await check.json().catch(() => ({})) as { config?: Record<string, unknown> };
        const config = payload.config || {};
        const title = escapeHtml(config.title, "صفحه موردنظر پیدا نشد");
        const description = escapeHtml(config.description, "ممکن است آدرس صفحه تغییر کرده باشد یا محتوای موردنظر دیگر در فروشگاه فعال نباشد.");
        const buttonLabel = escapeHtml(config.buttonLabel, "بازگشت به فروشگاه");
        const buttonHref = typeof config.buttonHref === "string" && config.buttonHref.startsWith("/") ? config.buttonHref : "/products";
        return new NextResponse(`<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="robots" content="noindex,follow"><title>${title} | اویل‌بار</title></head><body style="font-family:Arial,sans-serif;text-align:center;padding:12vh 1rem;color:#1f2937"><main><h1>${title}</h1><p>${description}</p><a href="${buttonHref}" style="display:inline-block;margin-top:1rem;padding:.75rem 1.25rem;background:#d97706;color:#fff;border-radius:.75rem;text-decoration:none">${buttonLabel}</a></main></body></html>`, { status: 404, headers: { "content-type": "text/html; charset=utf-8", "x-robots-tag": "noindex, follow" } });
      }
    } catch {
      // A temporary database failure must not take down a valid storefront route.
    }
  }
  if (!request.nextUrl.pathname.startsWith("/api/") && !request.nextUrl.pathname.startsWith("/_next/")) {
    if (request.nextUrl.pathname === "/products" || request.nextUrl.pathname === "/products/") {
      try {
        const brandResponse = await fetch(new URL(`/api/internal/brand-filter-redirect?pathname=${encodeURIComponent(request.nextUrl.pathname)}&search=${encodeURIComponent(request.nextUrl.search)}`, request.url), { cache: "no-store" });
        if (brandResponse.ok) { const brandData = await brandResponse.json() as { redirect?: string | null }; if (brandData.redirect) return NextResponse.redirect(new URL(brandData.redirect, request.url), 301); }
      } catch { /* keep listing available if redirect lookup is unavailable */ }
    }
    try {
      const redirectResponse = await fetch(new URL(`/api/internal/redirects?path=${encodeURIComponent(request.nextUrl.pathname)}`, request.url), { headers: { "x-oilbar-redirect-check": "1" }, cache: "no-store" });
      if (redirectResponse.ok) {
        const data = await redirectResponse.json() as { redirect?: string | null; statusCode?: number };
        if (data.redirect && (data.statusCode === 301 || data.statusCode === 302)) {
          const target = new URL(data.redirect, request.url);
          if (!target.search && request.nextUrl.search) target.search = request.nextUrl.search;
          if (target.href !== request.url) return NextResponse.redirect(target, data.statusCode);
        }
      }
    } catch {
      // Redirects are an enhancement; a database/network failure must not block the storefront.
    }
  }
  if (request.nextUrl.pathname.startsWith("/admin")) {
    return adminMiddleware(request);
  }

  const clickId = request.nextUrl.searchParams.get("torob_clid");
  if (!isValidTorobClickId(clickId)) return NextResponse.next();

  const signedCookie = await createTorobAttributionCookie(clickId, appConfig.NEXTAUTH_SECRET);
  const response = NextResponse.next();
  if (signedCookie) {
    response.cookies.set(TOROB_ATTRIBUTION_COOKIE, signedCookie, {
      httpOnly: true,
      secure: appConfig.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: TOROB_ATTRIBUTION_MAX_AGE_SECONDS,
    });
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
