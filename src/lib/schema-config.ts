import prisma from "@/lib/prisma";

export type SchemaPageType = "HOMEPAGE" | "CATEGORY" | "BRAND" | "PRODUCT" | "ARTICLE" | "VEHICLE" | "STATIC";

export async function getSchemaPageConfig(pageType: SchemaPageType, pageKey?: string) {
  if (process.env.NODE_ENV === "test" || process.env.NEXT_PHASE === "phase-production-build") return { enabled: true, settings: {} as Record<string, unknown>, customJson: null as string | null };
  try {
    const [global, override] = await Promise.all([
      prisma.seoSchemaConfig.findUnique({ where: { pageType } }),
      pageKey ? prisma.seoPageOverride.findUnique({ where: { pageKey } }) : null,
    ]);
    const settings = (global?.settings && typeof global.settings === "object" ? global.settings : {}) as Record<string, unknown>;
    const overrideSettings = override?.settings && typeof override.settings === "object" ? override.settings as Record<string, unknown> : {};
    return { enabled: override && !override.inherit && override.isEnabled != null ? override.isEnabled : (global?.isEnabled ?? true), settings: { ...settings, ...overrideSettings }, customJson: override?.customJson ?? null };
  } catch {
    return { enabled: true, settings: {}, customJson: null };
  }
}
