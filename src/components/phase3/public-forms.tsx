"use client";

import { useState } from "react";

function PublicForm({ endpoint, children }: { endpoint: string; children: React.ReactNode }) {
  const [state, setState] = useState<"idle" | "loading" | "ok" | "error">("idle");
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setState("loading");
    const form = event.currentTarget;
    try { const response = await fetch(endpoint, { method: "POST", body: new FormData(form) }); setState(response.ok ? "ok" : "error"); if (response.ok) form.reset(); } catch { setState("error"); }
  }
  return <form onSubmit={submit} className="space-y-4" dir="rtl"><input name="website" tabIndex={-1} autoComplete="off" className="absolute -left-[9999px] h-px w-px opacity-0" aria-hidden="true" />{children}{state === "ok" ? <p className="rounded-xl bg-emerald-50 p-3 text-sm font-bold text-emerald-700">درخواست شما ثبت شد. کارشناسان Oilbar با شما تماس می‌گیرند.</p> : null}{state === "error" ? <p className="rounded-xl bg-red-50 p-3 text-sm font-bold text-red-700">ارسال انجام نشد؛ لطفاً اطلاعات را بررسی و دوباره تلاش کنید.</p> : null}<button disabled={state === "loading"} className="btn-primary" type="submit">{state === "loading" ? "در حال ارسال…" : "ارسال درخواست"}</button></form>;
}

export function WholesaleLeadForm() { return <PublicForm endpoint="/api/wholesale"><div className="grid gap-3 md:grid-cols-2"><label className="text-sm font-bold">نام و نام خانوادگی<input className="input-zen mt-1" name="fullName" required maxLength={120} /></label><label className="text-sm font-bold">موبایل<input className="input-zen mt-1" name="mobile" required inputMode="tel" /></label><label className="text-sm font-bold">نام شرکت/فروشگاه<input className="input-zen mt-1" name="companyName" /></label><label className="text-sm font-bold">شهر<input className="input-zen mt-1" name="city" /></label></div><label className="text-sm font-bold">حجم خرید یا توضیحات<textarea className="input-zen mt-1 min-h-28" name="description" maxLength={3000} /></label><label className="flex items-center gap-2 text-sm"><input type="checkbox" name="privacyConsent" required /> با تماس کارشناسان برای پیگیری درخواست موافقم.</label></PublicForm>; }

export function ContactForm() { return <PublicForm endpoint="/api/contact"><div className="grid gap-3 md:grid-cols-2"><label className="text-sm font-bold">نام<input className="input-zen mt-1" name="name" required /></label><label className="text-sm font-bold">موبایل<input className="input-zen mt-1" name="mobile" inputMode="tel" /></label><label className="text-sm font-bold">ایمیل<input className="input-zen mt-1" name="email" type="email" /></label><label className="text-sm font-bold">موضوع<input className="input-zen mt-1" name="subject" /></label></div><label className="text-sm font-bold">پیام<textarea className="input-zen mt-1 min-h-36" name="message" required maxLength={5000} /></label></PublicForm>; }

export function OilReminderForm() { return <PublicForm endpoint="/api/oil-reminder"><div className="grid gap-3 md:grid-cols-2"><label className="text-sm font-bold">شماره موبایل<input className="input-zen mt-1" name="mobile" required inputMode="tel" /></label><label className="text-sm font-bold">فاصله یادآوری (ماه)<input className="input-zen mt-1" name="intervalMonths" type="number" min="1" max="24" defaultValue="6" /></label></div><label className="flex items-center gap-2 text-sm"><input type="checkbox" name="smsConsent" required /> برای دریافت یادآوری پیامکی رضایت دارم.</label><p className="text-xs leading-6 text-slate-500">ارسال پیامک به‌صورت پیش‌فرض غیرفعال است و فقط پس از فعال‌سازی سرویس در پنل مدیریت انجام می‌شود.</p></PublicForm>; }
