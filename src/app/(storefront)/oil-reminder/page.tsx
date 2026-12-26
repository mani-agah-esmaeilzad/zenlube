import { OilReminderForm } from "@/components/phase3/public-forms";
export const metadata = { title: "یادآوری تعویض روغن" };
export default function OilReminderPage() { return <div className="container-zen py-8" dir="rtl"><div className="mx-auto max-w-2xl admin-panel p-7"><h1 className="text-3xl font-black">یادآوری تعویض روغن</h1><p className="mt-3 mb-6 leading-8 text-slate-600">زمان تقریبی سرویس بعدی را ثبت کنید تا در صورت فعال بودن سرویس پیامکی، یادآوری دریافت کنید.</p><OilReminderForm /></div></div>; }
