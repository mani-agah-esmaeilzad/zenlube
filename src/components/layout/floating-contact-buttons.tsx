import prisma from "@/lib/prisma";

export async function FloatingContactButtons() {
  const setting = await prisma.floatingContactSetting.findUnique({ where: { id: "default" } }).catch(() => null);
  if (!setting?.enabled || !setting.settings || typeof setting.settings !== "object") return null;
  const s = setting.settings as { phone?: string; whatsapp?: string; telegram?: string; label?: string; position?: string; size?: string; animation?: string; desktop?: boolean; mobile?: boolean };
  const phone = s.phone?.replace(/\D/g, "");
  const whatsapp = s.whatsapp?.replace(/\D/g, "");
  const position = s.position === "bottom-right" ? "right-4" : "left-4";
  const size = s.size === "lg" ? "h-12 px-5" : s.size === "sm" ? "h-9 px-3" : "h-11 px-4";
  const visibility = `${s.desktop === false ? "md:hidden" : ""} ${s.mobile === false ? "hidden md:flex" : "flex"}`;
  const animation = s.animation === "pulse" ? "animate-pulse" : s.animation === "slide" ? "transition-transform hover:-translate-y-1" : "";
  return <div className={`fixed bottom-[calc(6.5rem+env(safe-area-inset-bottom))] ${position} z-[80] flex-col gap-2 ${visibility}`} dir="rtl">{phone ? <a className={`${size} ${animation} flex items-center gap-2 rounded-full bg-primary text-xs font-black text-white shadow-lg`} href={`tel:${phone}`} aria-label={s.label || "تماس با پشتیبانی"}>☎ {s.label || "تماس با پشتیبانی"}</a> : null}{whatsapp ? <a className={`${size} ${animation} flex items-center justify-center rounded-full bg-emerald-500 text-xs font-black text-white shadow-lg`} href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer">واتساپ</a> : null}{s.telegram ? <a className={`${size} ${animation} flex items-center justify-center rounded-full bg-sky-500 text-xs font-black text-white shadow-lg`} href={s.telegram.startsWith("http") ? s.telegram : `https://t.me/${s.telegram.replace(/^@/, "")}`} target="_blank" rel="noreferrer">تلگرام</a> : null}</div>;
}
