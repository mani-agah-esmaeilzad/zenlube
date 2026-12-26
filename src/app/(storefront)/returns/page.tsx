import Link from "next/link";
export const metadata = { title: "شرایط مرجوعی" };
export default function ReturnsPage() { return <div className="container-zen py-8" dir="rtl"><article className="mx-auto max-w-3xl admin-panel p-7 leading-8"><h1 className="text-3xl font-black">شرایط مرجوعی کالا</h1><p className="mt-5">در صورت مغایرت یا آسیب‌دیدگی، موضوع را از طریق پشتیبانی اعلام کنید تا طبق سیاست مرجوعی بررسی شود.</p><Link className="text-link-zen mt-5 inline-flex" href="/support">ارتباط با پشتیبانی</Link></article></div>; }
