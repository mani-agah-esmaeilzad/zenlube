import { saveSiteSettingAction } from "@/actions/admin";

const submitNotFound = async (formData: FormData): Promise<void> => { await saveSiteSettingAction(formData); };

export function NotFoundTab({ value }: { value: string }) {
  return <section className="admin-panel space-y-5 p-5 md:p-6" dir="rtl"><div><h2 className="text-xl font-black text-[#111827]">مدیریت صفحه ۴۰۴</h2><p className="mt-2 text-sm leading-7 text-[#667085]">عنوان، توضیح، دکمه و نمایش جستجو/دسته‌ها/محصولات را با JSON معتبر تنظیم کنید. تغییرات بدون redeploy منتشر می‌شوند.</p></div><form action={submitNotFound} className="space-y-4"><input name="key" type="hidden" value="error.404.config" /><textarea className="input-zen min-h-72 font-mono text-xs leading-6" defaultValue={value} dir="ltr" name="value" required /><div className="rounded-xl bg-[#FFFAEB] p-3 text-xs leading-6 text-[#93370D]">ساختار نمونه: title، description، buttonLabel، buttonHref، showSearch، showCategories و showProducts.</div><button className="btn-primary" type="submit">ذخیره و انتشار صفحه ۴۰۴</button></form></section>;
}
