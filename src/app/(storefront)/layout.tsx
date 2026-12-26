import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { TechnicalConsultation } from "@/components/layout/technical-consultation";
import { StructuredData } from "@/components/seo/structured-data";
import { buildStoreStructuredData, SITE_URL } from "@/lib/seo";
import { getActiveTrackingIntegrations } from "@/lib/tracking";
import { TrackingRuntime } from "@/components/tracking/tracking-runtime";
import { TrackingConsent } from "@/components/tracking/tracking-consent";
import { FloatingContactButtons } from "@/components/layout/floating-contact-buttons";
import { getStoreInfo } from "@/lib/site-settings";
import { getSchemaPageConfig } from "@/lib/schema-config";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateMetadata(): Promise<Metadata> {
  const storeInfo = await getStoreInfo();
  const title = storeInfo.nameFa || storeInfo.nameEn || "اویل‌بار";
  const description = storeInfo.description || "خرید آنلاین روغن موتور اصل، اکتان و مکمل‌های خودرو با مشاوره تخصصی.";
  return { title, description, metadataBase: new URL(SITE_URL), openGraph: { siteName: title, locale: "fa_IR", title, description } };
}

export default async function StorefrontLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [trackingIntegrations, storeInfo, schemaConfig] = await Promise.all([getActiveTrackingIntegrations(), getStoreInfo(), getSchemaPageConfig("HOMEPAGE", "/")]);
  return (
    <div className="site-shell flex min-h-screen flex-col bg-background">
      {schemaConfig.enabled ? <StructuredData data={buildStoreStructuredData(storeInfo)} /> : null}
      <a
        href="#site-main-content"
        className="sr-only fixed right-4 top-4 z-[170] rounded-xl bg-primary px-4 py-3 text-sm font-bold text-white focus:not-sr-only"
      >
        رفتن به محتوای اصلی
      </a>
      <div className="site-header-shell">
        <SiteHeader />
      </div>
      <main className="site-main flex-1 focus:outline-none" id="site-main-content" tabIndex={-1}>
        {children}
      </main>
      <div className="site-chrome">
        <SiteFooter />
      </div>
      <TechnicalConsultation />
      <FloatingContactButtons />
      <TrackingRuntime integrations={trackingIntegrations} />
      <TrackingConsent />
    </div>
  );
}
