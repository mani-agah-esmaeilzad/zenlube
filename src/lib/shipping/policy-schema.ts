type PolicyRow = { scope: string; settings?: unknown; title?: string; content?: string; categoryId?: string | null; productId?: string | null };

export function resolveShippingPolicy(rows: PolicyRow[]) {
  const ordered = [...rows].sort((a, b) => ({ GLOBAL: 0, CATEGORY: 1, PRODUCT: 2 }[a.scope] ?? 9) - ({ GLOBAL: 0, CATEGORY: 1, PRODUCT: 2 }[b.scope] ?? 9));
  const merged: Record<string, unknown> = {};
  for (const row of ordered) if (row.settings && typeof row.settings === "object" && !Array.isArray(row.settings)) Object.assign(merged, row.settings);
  return merged;
}

export function buildShippingReturnSchema(settings: Record<string, unknown>) {
  const countries = Array.isArray(settings.countries) ? settings.countries.filter((v): v is string => typeof v === "string" && Boolean(v.trim())) : [];
  const currency = typeof settings.currency === "string" && settings.currency ? settings.currency : "IRR";
  const shipping: Record<string, unknown> = { "@type": "OfferShippingDetails" };
  if (countries.length) shipping.shippingDestination = { "@type": "DefinedRegion", addressCountry: countries };
  if (settings.shippingCost !== undefined && settings.shippingCost !== "") shipping.shippingRate = { "@type": "MonetaryAmount", value: Number(settings.shippingCost), currency };
  const handlingMin = Number(settings.handlingMin); const handlingMax = Number(settings.handlingMax); const transitMin = Number(settings.transitMin); const transitMax = Number(settings.transitMax);
  if (Number.isFinite(handlingMin)) shipping.deliveryTime = { "@type": "ShippingDeliveryTime", handlingTime: { "@type": "QuantitativeValue", minValue: handlingMin, ...(Number.isFinite(handlingMax) ? { maxValue: handlingMax } : {}), unitCode: "DAY" } };
  if (Number.isFinite(transitMin)) { const deliveryTime = (shipping.deliveryTime as Record<string, unknown> | undefined) ?? { "@type": "ShippingDeliveryTime" }; deliveryTime.transitTime = { "@type": "QuantitativeValue", minValue: transitMin, ...(Number.isFinite(transitMax) ? { maxValue: transitMax } : {}), unitCode: "DAY" }; shipping.deliveryTime = deliveryTime; }
  const ret: Record<string, unknown> = { "@type": "MerchantReturnPolicy" };
  if (countries.length) ret.applicableCountry = countries;
  if (settings.returnWindowDays !== undefined && settings.returnWindowDays !== "") ret.merchantReturnDays = Number(settings.returnWindowDays);
  if (typeof settings.returnMethod === "string" && settings.returnMethod) ret.returnMethod = settings.returnMethod;
  if (typeof settings.returnFees === "string" && settings.returnFees) ret.returnFees = settings.returnFees;
  const warnings: string[] = []; if (!countries.length) warnings.push("کشور مقصد ثبت نشده است."); if (shipping.shippingRate === undefined) warnings.push("هزینه ارسال ثبت نشده است."); if (ret.merchantReturnDays === undefined) warnings.push("مهلت مرجوعی ثبت نشده است.");
  return { shippingDetails: Object.keys(shipping).length > 1 ? shipping : null, returnPolicy: Object.keys(ret).length > 1 ? ret : null, warnings };
}
