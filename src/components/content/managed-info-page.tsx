import { ManagedPageSections } from "@/components/content/managed-page-sections";
import { getManagedPage } from "@/lib/managed-page";

export async function ManagedInfoPage({ pageKey, fallbackTitle, fallbackText }: { pageKey: string; fallbackTitle: string; fallbackText: string }) {
  const page = await getManagedPage(pageKey);
  return <div className="container-zen py-8" dir="rtl"><article className="mx-auto max-w-4xl space-y-6"><header className="admin-panel p-7"><h1 className="text-3xl font-black">{page?.h1 || page?.title || fallbackTitle}</h1>{page?.description ? <p className="mt-3 leading-8 text-slate-600">{page.description}</p> : null}</header>{!page?.topContent ? <section className="admin-panel p-7 leading-8 text-slate-600"><p>{fallbackText}</p></section> : null}<ManagedPageSections pageKey={pageKey} position="both" includeFaq /></article></div>;
}
