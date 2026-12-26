export type CompatibilityRequirements = {
  viscosities?: string[];
  api?: string[];
  acea?: string[];
  approvals?: string[];
  engineTypes?: string[];
  engineCodes?: string[];
  fuelTypes?: string[];
  applications?: string[];
  yearFrom?: number | null;
  yearTo?: number | null;
};

export type CompatibilityProduct = {
  viscosity?: string | null;
  approvals?: string | null;
  oilType?: string | null;
  tags?: string[];
  technicalSpecs?: unknown;
};

type CompatibilityVehicle = {
  engineType?: string | null;
  engineCode?: string | null;
  yearFrom?: number | null;
  yearTo?: number | null;
};

function normalized(value: unknown) {
  return String(value ?? "")
    .trim()
    .toLocaleLowerCase("fa-IR")
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[\u200c\s]+/g, " ");
}

function values(value: unknown): string[] {
  if (Array.isArray(value)) return value.flatMap(values).filter(Boolean);
  if (value == null) return [];
  return String(value).split(/[,،/|;]/).map(normalized).filter(Boolean);
}

function specValues(product: CompatibilityProduct, key: string) {
  const specs = product.technicalSpecs && typeof product.technicalSpecs === "object" ? product.technicalSpecs as Record<string, unknown> : {};
  return values(specs[key] ?? specs[key.toLowerCase()] ?? specs[key.toUpperCase()]);
}

function includesAny(actual: string[], expected: string[]) {
  return expected.length === 0 || expected.some((item) => actual.includes(normalized(item)));
}

export function evaluateVehicleCompatibility(input: {
  product: CompatibilityProduct;
  vehicle: CompatibilityVehicle;
  requirements?: CompatibilityRequirements | null;
  mappingViscosity?: string | null;
  mappingYearFrom?: number | null;
  mappingYearTo?: number | null;
  mappingEngineCode?: string | null;
}) {
  const requirements = input.requirements ?? {};
  const reasons: string[] = [];
  const excluded: string[] = [];
  const viscosity = normalized(input.mappingViscosity || input.product.viscosity);
  const api = [...values(input.product.approvals), ...specValues(input.product, "api")];
  const acea = specValues(input.product, "acea");
  const approvals = [...values(input.product.approvals), ...specValues(input.product, "approvals")];
  const engineType = normalized(input.vehicle.engineType);
  const engineCode = normalized(input.mappingEngineCode || input.vehicle.engineCode);
  const productTags = values(input.product.tags);

  if (requirements.viscosities?.length && !includesAny([viscosity], requirements.viscosities)) excluded.push("ویسکوزیتهٔ محصول با نیاز خودرو منطبق نیست.");
  if (requirements.api?.length && !includesAny(api, requirements.api)) excluded.push("استاندارد API محصول تأیید نشده است.");
  if (requirements.acea?.length && !includesAny(acea, requirements.acea)) excluded.push("استاندارد ACEA محصول تأیید نشده است.");
  if (requirements.approvals?.length && !includesAny(approvals, requirements.approvals)) excluded.push("تأییدیهٔ سازندهٔ لازم در محصول وجود ندارد.");
  if (requirements.engineTypes?.length && !includesAny([engineType, ...productTags], requirements.engineTypes)) excluded.push("نوع موتور با کاربرد محصول سازگار نیست.");
  if (requirements.engineCodes?.length && !includesAny([engineCode], requirements.engineCodes)) excluded.push("کد موتور در قواعد سازگاری نیست.");
  if (requirements.fuelTypes?.length && !includesAny([normalized(input.product.oilType), ...productTags], requirements.fuelTypes)) excluded.push("نوع سوخت موردنیاز پوشش داده نشده است.");
  if (requirements.applications?.length && !includesAny([normalized(input.product.oilType), ...productTags], requirements.applications)) excluded.push("کاربرد فنی محصول با این خودرو منطبق نیست.");

  const vehicleFrom = input.mappingYearFrom ?? input.vehicle.yearFrom;
  const vehicleTo = input.mappingYearTo ?? input.vehicle.yearTo;
  if (requirements.yearFrom != null && vehicleTo != null && vehicleTo < requirements.yearFrom) excluded.push("بازهٔ تولید خودرو خارج از محدودهٔ قاعده است.");
  if (requirements.yearTo != null && vehicleFrom != null && vehicleFrom > requirements.yearTo) excluded.push("بازهٔ تولید خودرو خارج از محدودهٔ قاعده است.");
  if (!excluded.length) {
    if (viscosity) reasons.push(`ویسکوزیته ${viscosity}`);
    if (api.length) reasons.push(`استاندارد ${api.join("، ")}`);
    if (acea.length) reasons.push(`ACEA ${acea.join("، ")}`);
    if (engineCode) reasons.push(`کد موتور ${engineCode}`);
  }
  return { matches: excluded.length === 0, reasons, excluded };
}
