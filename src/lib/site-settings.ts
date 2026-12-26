import prisma from "@/lib/prisma";

export type StoreInfo = {
  nameFa?: string;
  nameEn?: string;
  legalName?: string;
  description?: string;
  logo?: string;
  favicon?: string;
  website?: string;
  phone?: string;
  supportPhone?: string;
  email?: string;
  province?: string;
  city?: string;
  address?: string;
  postalCode?: string;
  latitude?: number;
  longitude?: number;
  mapsUrl?: string;
  workingHours?: Record<string, string>;
  socialLinks?: Array<{ label: string; url: string; isVisible?: boolean; sortOrder?: number }>;
};

export type SeoConfig = {
  enabled?: boolean;
  includeProducts?: boolean;
  includeCategories?: boolean;
  includeBrands?: boolean;
  includeArticles?: boolean;
  includeCars?: boolean;
  structuredDataEnabled?: boolean;
  shippingPolicy?: Record<string, unknown>;
  returnPolicy?: Record<string, unknown>;
};
export type NavigationConfig = {
  header?: Array<{ label: string; href: string; visible?: boolean; sortOrder?: number }>;
  footerGroups?: Array<{ title: string; links: Array<{ label: string; href: string; visible?: boolean; sortOrder?: number }> }>;
};

const defaults: Record<string, string> = {
  "seo.robots": "User-agent: *\nAllow: /\nAllow: /api/torob/products\nDisallow: /api/\nSitemap: https://www.oilbar.ir/sitemap.xml",
  "seo.llms": "# Oilbar\n\nOilbar is a Persian automotive fluids store.\n\nSitemap: https://www.oilbar.ir/sitemap.xml",
  "seo.config": JSON.stringify({ enabled: true, includeProducts: true, includeCategories: true, includeBrands: true, includeArticles: true, includeCars: true, structuredDataEnabled: true }),
  "store.info": JSON.stringify({ nameFa: "اویل‌بار", nameEn: "Oilbar", socialLinks: [] }),
  "tracking.config": JSON.stringify({ enabled: false, head: "", bodyStart: "", bodyEnd: "" }),
  "navigation.config": JSON.stringify({}),
};

export async function getSiteSetting(key: string) {
  if (process.env.NODE_ENV === "test" || process.env.NEXT_PHASE === "phase-production-build") return defaults[key] ?? null;
  try {
    const row = await prisma.siteSetting.findUnique({ where: { key }, select: { value: true } });
    return row?.value ?? defaults[key] ?? null;
  } catch {
    return defaults[key] ?? null;
  }
}

export async function getPublicTextSetting(key: "seo.robots" | "seo.llms") {
  return getSiteSetting(key);
}

export async function getJsonSiteSetting<T>(key: string, fallback: T): Promise<T> {
  const raw = await getSiteSetting(key);
  if (!raw) return fallback;
  try {
    const parsed: unknown = JSON.parse(raw);
    return parsed as T;
  } catch {
    return fallback;
  }
}

export async function getStoreInfo() {
  return getJsonSiteSetting<StoreInfo>("store.info", { nameFa: "اویل‌بار", nameEn: "Oilbar", socialLinks: [] });
}

export async function getSeoConfig() {
  return getJsonSiteSetting<SeoConfig>("seo.config", { enabled: true, includeProducts: true, includeCategories: true, includeBrands: true, includeArticles: true, includeCars: true, structuredDataEnabled: true });
}

export async function getNavigationConfig() {
  return getJsonSiteSetting<NavigationConfig>("navigation.config", {});
}
