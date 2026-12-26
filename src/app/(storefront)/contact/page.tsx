import { ContactForm } from "@/components/phase3/public-forms";
import { ManagedInfoPage } from "@/components/content/managed-info-page";
export const metadata = { title: "تماس با Oilbar" };
export default function ContactPage() { return <div><ManagedInfoPage pageKey="/contact" fallbackTitle="تماس با ما" fallbackText="پیام شما در پنل مدیریت ثبت می‌شود و در اولین فرصت پاسخ می‌دهیم." /><div className="container-zen -mt-2 pb-8" dir="rtl"><div className="mx-auto max-w-3xl admin-panel p-6"><ContactForm /></div></div></div>; }
