"use client";

import { useActionState, useMemo, useRef, useState } from "react";
import type { Dispatch, SetStateAction } from "react";

import { deleteManagedPageMediaAction, saveManagedPageAction, saveManagedPageMediaAction } from "@/actions/admin";
import { MediaUploadField } from "@/components/admin/media-upload-field";
import type { AdminManagedPage, AdminManagedPageMedia } from "@/services/admin/types";
import type { ActionResult } from "@/actions/admin/types";

type FormState = { status: "idle" } | { status: "submitted"; result: ActionResult };
type FaqDraft = { question: string; answer: string; sortOrder: number; isVisible: boolean };
const initialState: FormState = { status: "idle" };

export function ManagedPageForm({ page }: { page?: AdminManagedPage }) {
  const [state, formAction, isPending] = useActionState(savePageReducer, initialState);
  const [faqs, setFaqs] = useState(() => page?.faqs.map((item) => ({ question: item.question, answer: item.answer, sortOrder: item.sortOrder, isVisible: item.isVisible })) ?? []);
  const faqJson = useMemo(() => JSON.stringify(faqs), [faqs]);

  return (
    <form action={formAction} className="space-y-5 rounded-3xl border border-[#E5E7EB] bg-white p-5">
      <input name="id" type="hidden" value={page?.id ?? ""} />
      <input name="faqItems" type="hidden" value={faqJson} readOnly />
      <div className="grid gap-4 md:grid-cols-2">
        <Field name="pageKey" label="شناسه صفحه / مسیر" defaultValue={page?.pageKey} placeholder="مثلاً /products یا product:{slug}" required readOnly={Boolean(page)} disabled={isPending} errors={readErrors(state, "pageKey")} />
        <Field name="slug" label="اسلاگ صفحه" defaultValue={page?.slug ?? ""} placeholder="اختیاری" disabled={isPending} errors={readErrors(state, "slug")} />
        <Field name="title" label="عنوان صفحه" defaultValue={page?.title ?? ""} disabled={isPending} errors={readErrors(state, "title")} />
        <Field name="h1" label="H1" defaultValue={page?.h1 ?? ""} disabled={isPending} errors={readErrors(state, "h1")} />
        <Field name="description" label="توضیح کوتاه / متادیسکریپشن" defaultValue={page?.description ?? ""} className="md:col-span-2" disabled={isPending} errors={readErrors(state, "description")} />
        <Field name="canonicalUrl" label="Canonical" defaultValue={page?.canonicalUrl ?? ""} placeholder="https://www.oilbar.ir/..." className="md:col-span-2" disabled={isPending} errors={readErrors(state, "canonicalUrl")} />
        <MediaUploadField name="shareImageUrl" label="تصویر اشتراک‌گذاری" defaultValue={page?.shareImageUrl} description="برای Open Graph و شبکه‌های اجتماعی." disabled={isPending} />
        <div className="grid gap-3">
          <Field name="shareImageAlt" label="متن جایگزین تصویر" defaultValue={page?.shareImageAlt ?? ""} placeholder="توضیح کوتاه برای دسترس‌پذیری و سئو" disabled={isPending} errors={readErrors(state, "shareImageAlt")} />
          <Field name="shareImageTitle" label="عنوان تصویر" defaultValue={page?.shareImageTitle ?? ""} placeholder="عنوانی که برای تصویر ثبت می‌شود" disabled={isPending} errors={readErrors(state, "shareImageTitle")} />
        </div>
        <Field name="contentUpdatedAt" label="تاریخ آخرین بروزرسانی" type="datetime-local" defaultValue={toDateTimeLocal(page?.contentUpdatedAt)} disabled={isPending} errors={readErrors(state, "contentUpdatedAt")} />
        <label className="text-xs font-bold text-[#374151] md:col-span-2">اسکیمای دلخواه JSON-LD<textarea name="customSchemaJson" defaultValue={page?.customSchemaJson ?? ""} className="input-zen mt-1 min-h-40 font-mono text-xs leading-6" placeholder={'{"@context":"https://schema.org","@type":"Article"}'} disabled={isPending} />{readErrors(state, "customSchemaJson")?.map((error) => <span key={error} className="mt-1 block text-[11px] text-[#DC2626]">{error}</span>)}<span className="mt-1 block text-[11px] font-normal text-[#667085]">یک شیء یا آرایه معتبر JSON وارد کنید؛ در صفحه با type=application/ld+json قرار می‌گیرد.</span></label>
      </div>

      <div className="grid gap-3 rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA] p-4 sm:grid-cols-2 lg:grid-cols-4">
        <Toggle name="noIndex" label="نوایندکس" defaultChecked={page?.noIndex ?? false} disabled={isPending} />
        <Toggle name="faqEnabled" label="نمایش سوالات متداول" defaultChecked={page?.faqEnabled ?? true} disabled={isPending} />
        <Toggle name="videoEnabled" label="نمایش ویدیو" defaultChecked={page?.videoEnabled ?? true} disabled={isPending} />
        <Toggle name="audioEnabled" label="نمایش ویس" defaultChecked={page?.audioEnabled ?? true} disabled={isPending} />
      </div>

      <PageRichTextEditor name="topContent" label="متن بالای صفحه" defaultValue={page?.topContent ?? ""} disabled={isPending} />
      <PageRichTextEditor name="bottomContent" label="متن پایین صفحه" defaultValue={page?.bottomContent ?? ""} disabled={isPending} />

      <section className="rounded-2xl border border-[#E5E7EB] p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><h3 className="text-sm font-black text-[#111827]">سوالات متداول این صفحه</h3><p className="mt-1 text-xs text-[#667085]">ترتیب، متن و نمایش هر سوال را همین‌جا تنظیم کنید.</p></div>
          <button type="button" className="btn-secondary !min-h-9 !px-3 text-xs" onClick={() => setFaqs((items) => [...items, { question: "", answer: "", sortOrder: items.length, isVisible: true }])}>افزودن سوال</button>
        </div>
        <div className="mt-4 space-y-3">
          {faqs.map((faq, index) => (
            <div key={`${index}-${faq.sortOrder}`} className="grid gap-3 rounded-2xl border border-[#E5E7EB] p-3 md:grid-cols-[minmax(0,1fr)_100px_auto]">
              <div className="grid gap-3 md:grid-cols-2 md:col-span-2">
                <input className="input-zen" placeholder="سوال" value={faq.question} onChange={(event) => updateFaq(setFaqs, index, { question: event.target.value })} />
                <textarea className="input-zen min-h-24" placeholder="پاسخ" value={faq.answer} onChange={(event) => updateFaq(setFaqs, index, { answer: event.target.value })} />
              </div>
              <div className="flex items-center gap-3 md:flex-col md:items-stretch">
                <label className="text-[11px] font-bold text-[#667085]">ترتیب<input className="input-zen mt-1" type="number" min={0} value={faq.sortOrder} onChange={(event) => updateFaq(setFaqs, index, { sortOrder: Number(event.target.value) || 0 })} /></label>
                <Toggle name={`faq-visible-${index}`} label="نمایش" checked={faq.isVisible} onChange={(checked) => updateFaq(setFaqs, index, { isVisible: checked })} />
              </div>
              <button type="button" className="self-center text-xs font-bold text-[#B42318]" onClick={() => setFaqs((items) => items.filter((_, itemIndex) => itemIndex !== index))}>حذف</button>
            </div>
          ))}
          {!faqs.length ? <p className="text-xs text-[#667085]">هنوز سوالی برای این صفحه ثبت نشده است.</p> : null}
        </div>
      </section>

      <FormMessage state={state} />
      <button type="submit" className="btn-primary" disabled={isPending}>{isPending ? "در حال ذخیره..." : page ? "ذخیره تغییرات صفحه" : "ساخت صفحه"}</button>
    </form>
  );
}

export function ManagedPageMediaForm({ pageId, media }: { pageId: string; media?: AdminManagedPageMedia }) {
  const [state, formAction, isPending] = useActionState(saveMediaReducer, initialState);
  const type = media?.type ?? "VIDEO";
  return (
    <form action={formAction} className="space-y-3 rounded-2xl border border-dashed border-[#D0D5DD] p-4">
      <input name="id" type="hidden" value={media?.id ?? ""} />
      <input name="pageId" type="hidden" value={pageId} />
      <div className="grid gap-3 md:grid-cols-2">
        <label className="text-xs font-bold text-[#374151]">نوع رسانه<select name="type" className="input-zen mt-1" defaultValue={type} disabled={Boolean(media) || isPending}><option value="VIDEO">ویدیو</option><option value="AUDIO">ویس</option></select></label>
        <Field name="title" label="عنوان" defaultValue={media?.title} disabled={isPending} errors={readErrors(state, "title")} />
        <Field name="sourceUrl" label="لینک آپارات / یوتیوب" defaultValue={media?.sourceUrl ?? ""} disabled={isPending} errors={readErrors(state, "sourceUrl")} />
        <Field name="durationSeconds" label="مدت (ثانیه)" type="number" defaultValue={media?.durationSeconds?.toString() ?? ""} disabled={isPending} errors={readErrors(state, "durationSeconds")} />
        <Field name="description" label="توضیح کوتاه" defaultValue={media?.description ?? ""} className="md:col-span-2" disabled={isPending} errors={readErrors(state, "description")} />
        <Field name="sortOrder" label="ترتیب" type="number" defaultValue={media?.sortOrder?.toString() ?? "0"} disabled={isPending} errors={readErrors(state, "sortOrder")} />
        <Toggle name="isVisible" label="نمایش" defaultChecked={media?.isVisible ?? true} disabled={isPending} />
      </div>
      <MediaUploadField name="fileUrl" label="آپلود فایل رسانه" defaultValue={media?.fileUrl} accept={type === "VIDEO" ? "video/*" : "audio/*"} preview={type === "VIDEO" ? "video" : "audio"} description="یا لینک بالا را وارد کنید؛ یکی از لینک یا فایل کافی است." disabled={isPending} />
      {type === "VIDEO" ? <>
        <MediaUploadField name="coverUrl" label="کاور ویدیو" defaultValue={media?.coverUrl} disabled={isPending} />
        <div className="grid gap-3 md:grid-cols-2">
          <Field name="coverAlt" label="alt کاور ویدیو" defaultValue={media?.coverAlt ?? ""} placeholder="توضیح تصویر کاور" disabled={isPending} errors={readErrors(state, "coverAlt")} />
          <Field name="coverTitle" label="عنوان کاور ویدیو" defaultValue={media?.coverTitle ?? ""} placeholder="عنوان تصویر کاور" disabled={isPending} errors={readErrors(state, "coverTitle")} />
        </div>
      </> : null}
      {type === "AUDIO" ? <PageRichTextEditor name="transcript" label="متن پیاده‌شده (اختیاری)" defaultValue={media?.transcript ?? ""} disabled={isPending} /> : null}
      <FormMessage state={state} />
      <button type="submit" className="btn-secondary !min-h-10 text-xs" disabled={isPending}>{isPending ? "در حال ذخیره..." : media ? "ذخیره رسانه" : "افزودن رسانه"}</button>
    </form>
  );
}

export function DeleteMediaButton({ id }: { id: string }) {
  return <form action={deleteManagedPageMediaAction}><input name="id" type="hidden" value={id} /><button className="text-xs font-bold text-[#B42318]" type="submit">حذف</button></form>;
}

export function PageRichTextEditor({ name, label, defaultValue, disabled }: { name: string; label: string; defaultValue?: string; disabled?: boolean }) {
  const [value, setValue] = useState(defaultValue ?? "");
  const editorRef = useRef<HTMLDivElement>(null);
  const command = (name: string, value?: string) => {
    editorRef.current?.focus();
    document.execCommand(name, false, value);
    setValue(editorRef.current?.innerHTML ?? "");
  };
  return (
    <div className="space-y-2">
      <p className="text-xs font-bold text-[#374151]">{label}</p>
      <div className="flex flex-wrap gap-1 rounded-t-2xl border border-b-0 border-[#D0D5DD] bg-[#F9FAFB] p-2">
        <ToolbarButton label="تیتر ۲" onClick={() => command("formatBlock", "h2")} />
        <ToolbarButton label="تیتر ۳" onClick={() => command("formatBlock", "h3")} />
        <ToolbarButton label="پررنگ" onClick={() => command("bold")} />
        <ToolbarButton label="لیست" onClick={() => command("insertUnorderedList")} />
        <ToolbarButton label="لینک" onClick={() => { const url = window.prompt("آدرس لینک"); if (url) command("createLink", url); }} />
        <ToolbarButton label="جدول" onClick={() => command("insertHTML", "<table><tbody><tr><th>عنوان</th><th>مقدار</th></tr><tr><td>ردیف</td><td>محتوا</td></tr></tbody></table>")} />
      </div>
      <div ref={editorRef} contentEditable={!disabled} suppressContentEditableWarning className="min-h-32 rounded-b-2xl border border-[#D0D5DD] p-4 text-sm leading-7 outline-none focus:border-[#F59E0B]" dangerouslySetInnerHTML={{ __html: defaultValue ?? "" }} onInput={(event) => setValue(event.currentTarget.innerHTML)} />
      <input name={name} type="hidden" value={value} readOnly />
      <p className="text-[11px] text-[#667085]">ویرایشگر HTML سبک: تیتر، متن پررنگ، فهرست، لینک و جدول.</p>
    </div>
  );
}

function ToolbarButton({ label, onClick }: { label: string; onClick: () => void }) { return <button type="button" className="rounded-lg border border-[#D0D5DD] px-2 py-1 text-[11px] font-bold text-[#475467] hover:bg-white" onClick={onClick}>{label}</button>; }

function Field({ name, label, defaultValue, placeholder, type = "text", className = "", required, readOnly, disabled, errors }: { name: string; label: string; defaultValue?: string; placeholder?: string; type?: string; className?: string; required?: boolean; readOnly?: boolean; disabled?: boolean; errors?: string[] }) { return <label className={`text-xs font-bold text-[#374151] ${className}`}>{label}<input className="input-zen mt-1" name={name} defaultValue={defaultValue} placeholder={placeholder} type={type} required={required} readOnly={readOnly} disabled={disabled} />{errors?.map((error) => <span key={error} className="mt-1 block text-[11px] text-[#DC2626]">{error}</span>)}</label>; }

function Toggle({ name, label, defaultChecked, checked, onChange, disabled }: { name: string; label: string; defaultChecked?: boolean; checked?: boolean; onChange?: (value: boolean) => void; disabled?: boolean }) { return <label className="flex items-center gap-2 text-xs font-bold text-[#374151]"><input className="size-4 accent-[#F59E0B]" type="checkbox" name={name} checked={checked} defaultChecked={checked === undefined ? defaultChecked : undefined} onChange={onChange ? (event) => onChange(event.target.checked) : undefined} disabled={disabled} />{label}</label>; }

function FormMessage({ state }: { state: FormState }) { if (state.status !== "submitted") return null; return state.result.success ? <p className="rounded-xl bg-green-50 px-3 py-2 text-xs font-bold text-green-700">با موفقیت ثبت شد.</p> : <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-700">{state.result.message ?? "خطا در ذخیره اطلاعات"}</p>; }
function readErrors(state: FormState, field: string) { return state.status === "submitted" && !state.result.success ? state.result.errors?.[field] : undefined; }
function toDateTimeLocal(value?: Date) { if (!value) return ""; const date = new Date(value); const pad = (number: number) => number.toString().padStart(2, "0"); return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`; }
function updateFaq(setFaqs: Dispatch<SetStateAction<FaqDraft[]>>, index: number, patch: Partial<FaqDraft>) { setFaqs((items) => items.map((item, itemIndex) => itemIndex === index ? { ...item, ...patch } : item)); }
async function savePageReducer(_: FormState, formData: FormData): Promise<FormState> { return { status: "submitted", result: await saveManagedPageAction(formData) }; }
async function saveMediaReducer(_: FormState, formData: FormData): Promise<FormState> { return { status: "submitted", result: await saveManagedPageMediaAction(formData) }; }
