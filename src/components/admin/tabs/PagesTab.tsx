import Link from "next/link";

import { deleteManagedPageAction } from "@/actions/admin";
import { DeleteMediaButton, ManagedPageForm, ManagedPageMediaForm } from "@/components/admin/forms/PageContentForms";
import type { PagesTabData } from "@/services/admin/types";

export function PagesTab({ data }: { data: PagesTabData }) {
  return (
    <div className="space-y-5">
      <section className="rounded-3xl border border-[#E5E7EB] bg-white p-5 md:p-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <h2 className="text-xl font-black text-[#111827]">صفحات سایت</h2>
            <p className="mt-2 max-w-3xl text-sm leading-7 text-[#667085]">
              برای هر مسیر عمومی یک صفحه محتوایی بسازید و متن سئو، سوالات متداول، ویدیو و ویس را مستقل مدیریت کنید. شناسه صفحه همان مسیر سایت است؛ مثل <code dir="ltr">/products</code> یا <code dir="ltr">/cars/mg-360</code>.
            </p>
          </div>
          <span className="admin-chip admin-chip-active">{data.pages.length.toLocaleString("fa-IR")} صفحه</span>
        </div>
        <div className="mt-5 rounded-2xl border border-dashed border-[#D0D5DD] bg-[#FAFAFA] p-4">
          <h3 className="text-sm font-black text-[#111827]">ساخت صفحه جدید</h3>
          <p className="mt-1 text-xs text-[#667085]">می‌توانید قبل از وجود صفحه در سایت، تنظیمات محتوایی و SEO آن را آماده کنید.</p>
          <div className="mt-4"><ManagedPageForm /></div>
        </div>
      </section>

      <section className="space-y-3">
        {data.pages.length ? data.pages.map((page) => (
          <details key={page.id} className="group rounded-3xl border border-[#E5E7EB] bg-white p-5">
            <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-black text-[#111827]">{page.title || page.pageKey}</h3>
                  <span className="admin-chip" dir="ltr">{page.pageKey}</span>
                  {page.noIndex ? <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-700">noindex</span> : null}
                </div>
                <p className="mt-2 text-xs text-[#667085]">{page.faqs.length.toLocaleString("fa-IR")} سوال · {page.media.length.toLocaleString("fa-IR")} رسانه · بروزرسانی {new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium" }).format(page.contentUpdatedAt)}</p>
              </div>
              <span className="text-xs font-extrabold text-[#B45309] group-open:hidden">ویرایش صفحه</span>
            </summary>
            <div className="mt-5 border-t border-dashed border-[#D0D5DD] pt-5">
              <ManagedPageForm page={page} />
              <div className="mt-5 grid gap-4 2xl:grid-cols-[minmax(0,1fr)_360px]">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div><h4 className="text-sm font-black text-[#111827]">رسانه‌های صفحه</h4><p className="mt-1 text-xs text-[#667085]">ویدیو و ویس به ترتیب ثبت‌شده در صفحه عمومی نمایش داده می‌شوند.</p></div>
                    <Link className="text-xs font-bold text-[#B45309]" href={page.pageKey.startsWith("/") ? page.pageKey : "/"} target="_blank">مشاهده صفحه</Link>
                  </div>
                  {page.media.length ? page.media.map((media) => (
                    <div key={media.id} className="rounded-2xl border border-[#E5E7EB] p-4">
                      <div className="flex items-start justify-between gap-3"><div><p className="text-sm font-bold text-[#111827]">{media.title}</p><p className="mt-1 text-xs text-[#667085]">{media.type === "VIDEO" ? "ویدیو" : "ویس"} · {media.isVisible ? "نمایش فعال" : "مخفی"}</p></div><DeleteMediaButton id={media.id} /></div>
                      <div className="mt-3"><ManagedPageMediaForm pageId={page.id} media={media} /></div>
                    </div>
                  )) : <p className="rounded-2xl border border-dashed border-[#D0D5DD] p-5 text-center text-xs text-[#667085]">رسانه‌ای برای این صفحه ثبت نشده است.</p>}
                </div>
                <ManagedPageMediaForm pageId={page.id} />
              </div>
              <form action={deleteManagedPageAction} className="mt-5 border-t border-dashed border-[#D0D5DD] pt-4"><input name="id" type="hidden" value={page.id} /><button className="text-xs font-bold text-[#B42318]" type="submit">حذف صفحه محتوایی</button></form>
            </div>
          </details>
        )) : <div className="rounded-3xl border border-dashed border-[#D0D5DD] bg-white p-8 text-center text-sm text-[#667085]">هنوز صفحه‌ای برای مدیریت محتوا ساخته نشده است.</div>}
      </section>
    </div>
  );
}
