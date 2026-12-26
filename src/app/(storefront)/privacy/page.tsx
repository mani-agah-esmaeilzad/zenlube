import Link from "next/link";
export const metadata = { title: "حریم خصوصی" };
export default function PrivacyPage() { return <div className="container-zen py-8" dir="rtl"><article className="mx-auto max-w-3xl admin-panel p-7 leading-8"><h1 className="text-3xl font-black">حریم خصوصی</h1><p className="mt-5">اطلاعات تماس و سفارش شما فقط برای پردازش سفارش، پشتیبانی و مواردی که صریحاً رضایت داده‌اید استفاده می‌شود.</p><Link className="text-link-zen mt-5 inline-flex" href="/policy">نسخه کامل سیاست حریم خصوصی</Link></article></div>; }
