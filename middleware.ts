import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { config as appConfig } from "@/lib/config";
import { createTorobAttributionCookie, isValidTorobClickId, TOROB_ATTRIBUTION_COOKIE, TOROB_ATTRIBUTION_MAX_AGE_SECONDS } from "@/lib/torob-attribution";

async function protectAdmin(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith("/admin/login")) return NextResponse.next();
  const token = await getToken({ req: request, secret: appConfig.NEXTAUTH_SECRET });
  const role = token?.role;
  const adminExpiresAt = token?.adminExpiresAt;
  if (role === "ADMIN" && typeof adminExpiresAt === "number" && adminExpiresAt < Math.floor(Date.now() / 1000)) {
    const url = new URL("/sign-in", request.url);
    url.searchParams.set("callbackUrl", request.nextUrl.pathname);
    url.searchParams.set("reason", "admin-session-expired");
    return NextResponse.redirect(url);
  }
  if (role !== "ADMIN") {
    const url = new URL("/sign-in", request.url);
    url.searchParams.set("callbackUrl", request.nextUrl.pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export async function middleware(request: NextRequest) {
  if (request.nextUrl.pathname === "/products" || request.nextUrl.pathname === "/products/") {
    const brand = request.nextUrl.searchParams.get("brand")?.trim().toLowerCase();
    const hasMeaningfulFilter = ["category", "viscosity", "oilType", "volume", "minPrice", "maxPrice", "availability", "car", "q", "query"].some((key) => request.nextUrl.searchParams.has(key));
    const knownBrands = new Set(["aidlube", "bareliz", "fosser", "zado", "xado", "zic", "aisin", "caspian", "woofer", "persia-sign", "behtam", "motosel", "castrol"]);
    if (brand && knownBrands.has(brand) && !hasMeaningfulFilter) {
      const page = request.nextUrl.searchParams.get("page");
      return NextResponse.redirect(new URL(`/brands/${encodeURIComponent(brand)}${page && Number(page) > 1 ? `?page=${encodeURIComponent(page)}` : ""}`, "https://www.oilbar.ir"), 301);
    }
    try {
      const response = await fetch(new URL(`/api/internal/brand-filter-redirect?pathname=${encodeURIComponent(request.nextUrl.pathname)}&search=${encodeURIComponent(request.nextUrl.search)}`, request.url), { cache: "no-store" });
      if (response.ok) { const data = await response.json() as { redirect?: string | null }; if (data.redirect) return NextResponse.redirect(new URL(data.redirect, request.url), 301); }
    } catch { /* do not block catalog if redirect lookup is unavailable */ }
  }
  if (request.nextUrl.pathname.startsWith("/admin")) return protectAdmin(request);
  if (request.nextUrl.pathname === "/products/compare" || request.nextUrl.pathname === "/products/compare/") return NextResponse.redirect(new URL(`/compare${request.nextUrl.search}`, request.url), 301);
  if (request.nextUrl.pathname === "/cars/compare" || request.nextUrl.pathname === "/cars/compare/") return NextResponse.next();

  const routeMatch = request.nextUrl.pathname.match(/^\/(products|categories|brands|blog|cars|authors)\/([^/]+)\/?$/);
  if (routeMatch && !((routeMatch[1] === "cars" || routeMatch[1] === "products") && routeMatch[2] === "compare")) {
    const type = ({ products: "product", categories: "category", brands: "brand", blog: "article", cars: "car", authors: "author" } as const)[routeMatch[1] as "products" | "categories" | "brands" | "blog" | "cars" | "authors"];
    try {
      const check = await fetch(new URL(`/api/internal/route-exists?type=${type}&slug=${encodeURIComponent(routeMatch[2])}`, "http://127.0.0.1:3000"), { cache: "no-store" });
      if (check.status === 404) return new NextResponse("صفحه موردنظر پیدا نشد", { status: 404, headers: { "content-type": "text/plain; charset=utf-8", "x-robots-tag": "noindex, follow" } });
    } catch {
      // A temporary database failure must not take down a valid storefront route.
    }
  }
  const clickId = request.nextUrl.searchParams.get("torob_clid");
  if (!isValidTorobClickId(clickId)) return NextResponse.next();
  const signedCookie = await createTorobAttributionCookie(clickId, appConfig.NEXTAUTH_SECRET);
  const response = NextResponse.next();
  if (signedCookie) response.cookies.set(TOROB_ATTRIBUTION_COOKIE, signedCookie, { httpOnly: true, secure: appConfig.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: TOROB_ATTRIBUTION_MAX_AGE_SECONDS });
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
