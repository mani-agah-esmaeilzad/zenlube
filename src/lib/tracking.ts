import prisma from "@/lib/prisma";

export type TrackingIntegrationView = {
  id: string;
  name: string;
  type: string;
  trackingId?: string | null;
  code?: string | null;
  location: string;
  pageTarget: string;
  consentRequired: boolean;
  consentCategory: string;
};

export function trackingTargetMatches(target: string, pathname: string) {
  if (target === "ALL") return true;
  if (target === "HOME") return pathname === "/";
  if (target === "PRODUCTS") return pathname === "/products" || pathname.startsWith("/products/");
  if (target === "PRODUCT") return pathname.startsWith("/products/");
  if (target === "CATEGORIES") return pathname.startsWith("/categories");
  if (target === "BRANDS") return pathname.startsWith("/brands");
  if (target === "BLOG") return pathname.startsWith("/blog");
  if (target === "CARS") return pathname.startsWith("/cars");
  return true;
}

export async function getActiveTrackingIntegrations(): Promise<TrackingIntegrationView[]> {
  if (process.env.NODE_ENV === "test" || process.env.NEXT_PHASE === "phase-production-build") return [];
  try {
    return await prisma.trackingIntegration.findMany({ where: { isActive: true }, orderBy: { createdAt: "asc" }, select: { id: true, name: true, type: true, trackingId: true, code: true, location: true, pageTarget: true, consentRequired: true, consentCategory: true } });
  } catch {
    return [];
  }
}
