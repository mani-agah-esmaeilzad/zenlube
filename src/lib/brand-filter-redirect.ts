export function getBrandOnlyRedirect(pathname: string, search: string, brandSlugs: Set<string>) {
  if (pathname !== "/products" && pathname !== "/products/") return null;
  const params = new URLSearchParams(search); const brand = params.get("brand")?.trim().toLowerCase(); if (!brand || !brandSlugs.has(brand)) return null;
  const meaningful = ["category", "viscosity", "oilType", "volume", "minPrice", "maxPrice", "availability", "car", "q", "query"].some((key) => params.has(key)); if (meaningful) return null;
  const kept = new URLSearchParams(); const page = params.get("page"); if (page && Number(page) > 1) kept.set("page", page);
  return `/brands/${encodeURIComponent(brand)}${kept.toString() ? `?${kept}` : ""}`;
}
