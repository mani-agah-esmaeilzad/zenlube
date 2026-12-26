type ProductFilterFieldsProps = {
  brands: Array<{ id: string; name: string; slug: string }>;
  categories: Array<{ id: string; name: string; slug: string }>;
  viscosities: string[];
  oilTypes: string[];
  defaults: {
    brand?: string | string[];
    car?: string;
    category?: string | string[];
    viscosity?: string | string[];
    oilType?: string | string[];
    inStock: boolean;
    maxPrice?: number;
    minPrice?: number;
    minRating?: number;
    search?: string;
    sort?: string;
  };
  includeSearch?: boolean;
};

export function ProductFilterFields({
  brands,
  categories,
  viscosities,
  oilTypes,
  defaults,
  includeSearch = true,
}: ProductFilterFieldsProps) {
  const selected = (value: string | string[] | undefined) => Array.isArray(value) ? value : value ? [value] : [];
  return (
    <div className="space-y-4">
      {includeSearch ? (
        <Field label="جستجو">
          <input
            autoComplete="off"
            className="input-zen mt-2"
            defaultValue={defaults.search}
            name="search"
            placeholder="نام، برند، ویسکوزیته یا کد کالا"
          />
        </Field>
      ) : null}

      <Field label="دسته‌بندی">
        <select className="input-zen mt-2" defaultValue={selected(defaults.category)} name="category" multiple size={Math.min(4, categories.length + 1)}>
          <option value="">همه دسته‌ها</option>
          {categories.map((item) => (
            <option key={item.id} value={item.slug}>
              {item.name}
            </option>
          ))}
        </select>
      </Field>

      <Field label="برند">
        <select className="input-zen mt-2" defaultValue={selected(defaults.brand)} name="brand" multiple size={Math.min(4, brands.length + 1)}>
          <option value="">همه برندها</option>
          {brands.map((item) => (
            <option key={item.id} value={item.slug}>
              {item.name}
            </option>
          ))}
        </select>
      </Field>

      {viscosities.length ? (
        <Field label="ویسکوزیته">
          <select className="input-zen mt-2" defaultValue={selected(defaults.viscosity)} name="viscosity" multiple size={Math.min(4, viscosities.length + 1)}>
            <option value="">همه گریدها</option>
            {viscosities.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </Field>
      ) : null}

      {oilTypes.length ? (
        <Field label="نوع روغن">
          <select className="input-zen mt-2" defaultValue={selected(defaults.oilType)} name="oilType" multiple size={Math.min(4, oilTypes.length + 1)}>
            <option value="">همه انواع</option>
            {oilTypes.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </Field>
      ) : null}

      <Field label="مناسب برای خودرو">
        <input className="input-zen mt-2" defaultValue={defaults.car} name="car" placeholder="اسلاگ یا مدل خودرو" />
      </Field>

      <div className="grid gap-3 min-[360px]:grid-cols-2">
        <Field label="حداقل قیمت">
          <input
            className="input-zen mt-2"
            defaultValue={defaults.minPrice}
            inputMode="numeric"
            name="minPrice"
            placeholder="مثلاً 500000"
          />
        </Field>
        <Field label="حداکثر قیمت">
          <input
            className="input-zen mt-2"
            defaultValue={defaults.maxPrice}
            inputMode="numeric"
            name="maxPrice"
            placeholder="مثلاً 5000000"
          />
        </Field>
      </div>

      <label className="flex min-h-11 items-center justify-between border-y border-border px-1 py-2 text-sm font-bold text-text">
        فقط کالاهای موجود
        <input className="size-4 accent-[#D97706]" defaultChecked={defaults.inStock} name="inStock" type="checkbox" value="1" />
      </label>

      <Field label="حداقل امتیاز">
        <select className="input-zen mt-2" defaultValue={defaults.minRating ?? ""} name="minRating">
          <option value="">همه امتیازها</option>
          <option value="4">۴ ستاره و بیشتر</option>
          <option value="3">۳ ستاره و بیشتر</option>
        </select>
      </Field>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-xs font-bold text-text">
      {label}
      {children}
    </label>
  );
}
