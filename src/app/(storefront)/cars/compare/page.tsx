import Link from "next/link";
import { getCarBySlug, getCarsWithProducts } from "@/lib/data";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function CarComparePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const selected = [params.a, params.b, params.c].flatMap((value) => Array.isArray(value) ? value : value ? [value] : []).filter(Boolean).slice(0, 3) as string[];
  const cars = selected.length ? (await Promise.all(selected.map((slug) => getCarBySlug(slug)))).filter(Boolean) : [];
  const allCars = await getCarsWithProducts();
  const configuredFields = await prisma.vehicleComparisonField.findMany({ where: { isVisible: true }, orderBy: { displayOrder: "asc" } });
  const fields = configuredFields.length ? configuredFields : [{ key: "yearFrom", label: "سال شروع", unit: "" }, { key: "yearTo", label: "سال پایان", unit: "" }, { key: "engineType", label: "نوع موتور", unit: "" }, { key: "engineCode", label: "کد موتور", unit: "" }, { key: "viscosity", label: "ویسکوزیته", unit: "" }, { key: "specification", label: "استاندارد", unit: "" }, { key: "oilCapacityLit", label: "حجم روغن", unit: "لیتر" }];
  return <div className="container-zen space-y-6 py-6" dir="rtl">
    <header className="border-b border-border pb-5"><h1 className="text-2xl font-black text-text-strong">مقایسه مشخصات خودروها</h1><p className="mt-2 text-sm leading-7 text-text-muted">تا سه مدل را انتخاب کنید؛ فقط داده‌های فنی ثبت‌شده نمایش داده می‌شود و مقدار حدسی ساخته نمی‌شود.</p></header>
    <form className="grid gap-3 md:grid-cols-3" method="get">{["a", "b", "c"].map((name, index) => <label className="text-xs font-bold" key={name}>خودرو {index + 1}<select className="input-zen mt-1" defaultValue={selected[index] ?? ""} name={name}><option value="">انتخاب خودرو</option>{allCars.map((car) => <option key={car.slug} value={car.slug}>{car.manufacturer} {car.model}</option>)}</select></label>)}<button className="btn-primary md:col-span-3 md:w-fit" type="submit">نمایش مقایسه</button></form>
    {cars.length >= 2 ? <div className="overflow-x-auto border border-border"><table className="min-w-[700px] w-full text-sm"><thead><tr className="border-b bg-surface"><th className="p-3 text-right">مشخصه</th>{cars.map((car) => <th className="p-3 text-right" key={car!.id}>{car!.manufacturer} {car!.model}</th>)}</tr></thead><tbody>{fields.map((field) => <tr className="border-b" key={field.key}><th className="p-3 text-right font-bold">{field.label}{field.unit ? ` (${field.unit})` : ""}</th>{cars.map((car) => <td className="p-3" key={car!.id}>{String((car as unknown as Record<string, unknown>)[field.key] ?? (car!.technicalSpecs && typeof car!.technicalSpecs === "object" ? (car!.technicalSpecs as Record<string, unknown>)[field.key] : undefined) ?? "ثبت نشده")}</td>)}</tr>)}</tbody></table></div> : <p className="rounded-xl border border-dashed border-border p-6 text-sm text-text-muted">برای شروع، حداقل دو خودرو انتخاب کنید.</p>}
    <Link className="text-sm font-bold text-primary-accent-strong" href="/cars">بازگشت به دفترچه خودروها</Link>
  </div>;
}
