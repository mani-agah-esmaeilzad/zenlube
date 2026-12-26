import Link from "next/link";
import { ManagedInfoPage } from "@/components/content/managed-info-page";
export const metadata = { title: "شرایط مرجوعی" };
export default function ReturnsPage() { return <div><ManagedInfoPage pageKey="/returns" fallbackTitle="شرایط مرجوعی کالا" fallbackText="در صورت مغایرت یا آسیب‌دیدگی، موضوع را از طریق پشتیبانی اعلام کنید." /><div className="container-zen pb-8" dir="rtl"><Link className="text-link-zen" href="/support">ارتباط با پشتیبانی</Link></div></div>; }
