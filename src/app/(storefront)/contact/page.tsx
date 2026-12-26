import { ContactForm } from "@/components/phase3/public-forms";
export const metadata = { title: "تماس با Oilbar" };
export default function ContactPage() { return <div className="container-zen py-8" dir="rtl"><div className="mx-auto max-w-3xl admin-panel p-6 md:p-8"><h1 className="text-3xl font-black">تماس با ما</h1><p className="mt-3 mb-6 leading-8 text-slate-600">پیام شما در پنل مدیریت ثبت می‌شود و در اولین فرصت پاسخ می‌دهیم.</p><ContactForm /></div></div>; }
