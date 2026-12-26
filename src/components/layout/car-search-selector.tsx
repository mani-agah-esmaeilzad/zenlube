"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { CarHierarchy } from "@/lib/data";

type CarSearchSelectorProps = {
  hierarchy: CarHierarchy[];
};

export function CarSearchSelector({ hierarchy }: CarSearchSelectorProps) {
  const router = useRouter();
  const [selectedBrand, setSelectedBrand] = useState<string>("");
  const [selectedModel, setSelectedModel] = useState<string>("");
  const [selectedCarSlug, setSelectedCarSlug] = useState<string>("");
  const [selectedYear, setSelectedYear] = useState<string>("");
  const [selectedEngine, setSelectedEngine] = useState<string>("");

  const models = useMemo(() => {
    if (!selectedBrand) {
      return [];
    }
    const brand = hierarchy.find((item) => item.brand === selectedBrand);
    return brand?.models ?? [];
  }, [hierarchy, selectedBrand]);

  const cars = useMemo(() => {
    if (!selectedModel) {
      return [];
    }
    return models.find((item) => item.model === selectedModel)?.options ?? [];
  }, [models, selectedModel]);

  const handleBrandChange = (value: string) => {
    setSelectedBrand(value);
    setSelectedModel("");
    setSelectedCarSlug("");
    setSelectedYear(""); setSelectedEngine("");
  };

  const handleModelChange = (value: string) => {
    setSelectedModel(value);
    setSelectedCarSlug("");
    setSelectedYear(""); setSelectedEngine("");
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (selectedCarSlug) {
      router.push(`/cars/${selectedCarSlug}?year=${encodeURIComponent(selectedYear)}${selectedEngine ? `&engine=${encodeURIComponent(selectedEngine)}` : ""}`);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="grid w-full gap-3 text-sm text-slate-600 sm:grid-cols-2 xl:grid-cols-[1.2fr_1fr_1fr_auto]"
    >
      <label className="flex flex-col gap-1 text-xs text-slate-500">
        برند خودرو
        <select
          value={selectedBrand}
          onChange={(event) => handleBrandChange(event.target.value)}
          className="input-zen !min-h-11 w-full rounded-xl px-3 py-2 text-sm text-[#475467]"
        >
          <option value="">انتخاب برند</option>
          {hierarchy.map((brand) => (
            <option key={brand.brand} value={brand.brand}>
              {brand.brand}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1 text-xs text-slate-500">
        مدل
        <select
          value={selectedModel}
          onChange={(event) => handleModelChange(event.target.value)}
          className="input-zen !min-h-11 w-full rounded-xl px-3 py-2 text-sm text-[#475467] disabled:cursor-not-allowed disabled:opacity-40"
          disabled={!selectedBrand}
        >
          <option value="">انتخاب مدل</option>
          {models.map((model) => (
            <option key={model.model} value={model.model}>
              {model.model}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1 text-xs text-slate-500">
        سال ساخت
        <select value={selectedYear} onChange={(event) => setSelectedYear(event.target.value)} className="input-zen !min-h-11 w-full rounded-xl px-3 py-2 text-sm text-[#475467] disabled:opacity-40" disabled={!selectedCarSlug}>
          <option value="">همه سال‌ها</option>
          {(() => { const car = cars.find((item) => item.slug === selectedCarSlug); const from = car?.yearFrom ?? car?.yearTo; const to = car?.yearTo ?? car?.yearFrom; return from && to ? Array.from({ length: Math.max(1, to - from + 1) }, (_, index) => <option key={from + index} value={from + index}>{(from + index).toLocaleString("fa-IR")}</option>) : []; })()}
        </select>
      </label>

      <label className="flex flex-col gap-1 text-xs text-slate-500">
        موتور
        <select value={selectedEngine} onChange={(event) => setSelectedEngine(event.target.value)} className="input-zen !min-h-11 w-full rounded-xl px-3 py-2 text-sm text-[#475467] disabled:opacity-40" disabled={!selectedCarSlug}>
          <option value="">همه موتورها</option>
          {Array.from(new Set(cars.filter((item) => item.slug === selectedCarSlug).map((item) => item.engineCode || item.engineType).filter((engine): engine is string => Boolean(engine)))).map((engine) => <option key={engine} value={engine}>{engine}</option>)}
        </select>
      </label>

      <label className="flex flex-col gap-1 text-xs text-slate-500">
        تیپ / نسل
        <select
          value={selectedCarSlug}
          onChange={(event) => setSelectedCarSlug(event.target.value)}
          className="input-zen !min-h-11 w-full rounded-xl px-3 py-2 text-sm text-[#475467] disabled:cursor-not-allowed disabled:opacity-40"
          disabled={!selectedModel}
        >
          <option value="">انتخاب نسخه</option>
          {cars.map((car) => (
            <option key={car.slug} value={car.slug}>
              {car.label}
            </option>
          ))}
        </select>
      </label>

      <button
        type="submit"
        disabled={!selectedCarSlug}
        className="btn-primary justify-self-start px-4 text-xs font-semibold disabled:cursor-not-allowed disabled:border-[#D0D5DD] disabled:bg-[#EAECF0] disabled:text-[#98A2B3] xl:self-end"
      >
        مشاهده دفترچه
      </button>
    </form>
  );
}
