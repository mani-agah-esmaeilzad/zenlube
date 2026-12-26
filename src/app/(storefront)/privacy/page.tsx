import Link from "next/link";
import { ManagedInfoPage } from "@/components/content/managed-info-page";
export const metadata = { title: "حریم خصوصی" };
export default function PrivacyPage() { return <div><ManagedInfoPage pageKey="/privacy" fallbackTitle="حریم خصوصی" fallbackText="اطلاعات تماس و سفارش شما فقط برای پردازش سفارش، پشتیبانی و مواردی که صریحاً رضایت داده‌اید استفاده می‌شود." /><div className="container-zen pb-8" dir="rtl"><Link className="text-link-zen" href="/policy">نسخه کامل سیاست حریم خصوصی</Link></div></div>; }
