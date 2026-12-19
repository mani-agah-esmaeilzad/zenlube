import { createPublicKey, verify as verifySignature, type KeyObject } from "node:crypto";

import { safeImageSrc } from "@/lib/local-assets";
import { getCashPriceBreakdown, type ProductPromotionLike } from "@/lib/pricing";

export const TOROB_API_VERSION = "torob_api_v3";
export const TOROB_PAGE_SIZE = 100;
export const TOROB_PUBLIC_KEY = `-----BEGIN PUBLIC KEY-----
MCowBQYDK2VwAyEAt6Mu4T0pBORY11W+QeM35UsmLO3vsf+6yKpFDEImFk0=
-----END PUBLIC KEY-----`;

export type TorobProductRequest =
  | { type: "urls"; values: string[] }
  | { type: "uniques"; values: string[] }
  | { type: "page"; page: number; sort: "date_added_desc" | "date_updated_desc" }
  | { type: "cursor"; cursor?: string; sort: "product_id_desc" };

export class TorobRequestError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "TorobRequestError";
  }
}

function isNonEmptyStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.length > 0 && value.every((item) => typeof item === "string" && item.length > 0);
}

export function parseTorobProductRequest(value: unknown): TorobProductRequest {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new TorobRequestError("request body must be a JSON object");
  }

  const input = value as Record<string, unknown>;
  if ("page_urls" in input) {
    if (!isNonEmptyStringArray(input.page_urls)) throw new TorobRequestError("page_urls must be a non-empty list of strings");
    return { type: "urls", values: input.page_urls };
  }
  if ("page_uniques" in input) {
    if (!isNonEmptyStringArray(input.page_uniques)) throw new TorobRequestError("page_uniques must be a non-empty list of strings");
    return { type: "uniques", values: input.page_uniques };
  }

  if (input.sort === "product_id_desc" || "cursor" in input) {
    if (input.sort !== "product_id_desc") throw new TorobRequestError("cursor requests require product_id_desc sort");
    if ("page" in input || "limit" in input || "size" in input) {
      throw new TorobRequestError("cursor requests must not include page, limit, or size");
    }
    if ("cursor" in input && (typeof input.cursor !== "string" || input.cursor.length === 0 || input.cursor.length > 2048)) {
      throw new TorobRequestError("cursor must be a non-empty string");
    }
    return {
      type: "cursor",
      sort: "product_id_desc",
      ...(typeof input.cursor === "string" ? { cursor: input.cursor } : {}),
    };
  }

  if (!("page" in input)) throw new TorobRequestError("page parameter is not provided");
  if (!Number.isInteger(input.page) || Number(input.page) < 1) throw new TorobRequestError("page must be an integer starting from 1");
  if (!("sort" in input)) throw new TorobRequestError("sort parameter is not provided");
  if (input.sort !== "date_added_desc" && input.sort !== "date_updated_desc") {
    throw new TorobRequestError("sort must be date_added_desc or date_updated_desc");
  }

  return { type: "page", page: Number(input.page), sort: input.sort };
}

function decodeJsonPart(part: string) {
  try {
    return JSON.parse(Buffer.from(part, "base64url").toString("utf8")) as Record<string, unknown>;
  } catch {
    throw new Error("توکن ترب ساختار معتبری ندارد.");
  }
}

/** The shop is served on both oilbar.ir and www.oilbar.ir; either may be registered in Torob. */
function normalizeTorobHost(value: string) {
  return value.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "").replace(/:\d+$/, "").replace(/^www\./, "");
}

export function verifyTorobJwt(
  token: string,
  audience: string,
  options: { now?: Date; publicKey?: string | KeyObject } = {},
) {
  const parts = token.split(".");
  if (parts.length !== 3) throw new Error("توکن ترب ساختار معتبری ندارد.");

  const [encodedHeader, encodedPayload, encodedSignature] = parts;
  const header = decodeJsonPart(encodedHeader);
  const payload = decodeJsonPart(encodedPayload);

  if (header.alg !== "EdDSA" || (header.v !== 1 && header.v !== "1")) {
    throw new Error("نسخه یا الگوریتم توکن ترب معتبر نیست.");
  }

  const publicKey = typeof options.publicKey === "string" || !options.publicKey
    ? createPublicKey(options.publicKey ?? TOROB_PUBLIC_KEY)
    : options.publicKey;
  const signingInput = Buffer.from(`${encodedHeader}.${encodedPayload}`);
  const signature = Buffer.from(encodedSignature, "base64url");
  if (!verifySignature(null, signingInput, publicKey, signature)) {
    throw new Error("امضای توکن ترب معتبر نیست.");
  }

  if (typeof payload.aud !== "string" || normalizeTorobHost(payload.aud) !== normalizeTorobHost(audience)) {
    throw new Error("دامنه توکن ترب با دامنه درخواست مطابقت ندارد.");
  }
  if (typeof payload.exp !== "number" || typeof payload.nbf !== "number") {
    throw new Error("زمان اعتبار توکن ترب ناقص است.");
  }

  const nowSeconds = Math.floor((options.now ?? new Date()).getTime() / 1000);
  if (nowSeconds > payload.exp) throw new Error("توکن ترب منقضی شده است.");
  if (nowSeconds < payload.nbf) throw new Error("توکن ترب هنوز معتبر نشده است.");

  return payload;
}

/** Every amount sent to Torob (product prices and order reports) is in rial, the store's own unit, as a whole number. */
export function toTorobRials(rials: number) {
  return Math.max(0, Math.round(rials));
}

export function rialToTorobToman(value: number) {
  return Math.max(0, Math.round(value / 10));
}

export function absoluteStorefrontUrl(value: string, baseUrl: string) {
  try {
    return new URL(value, `${baseUrl.replace(/\/$/, "")}/`).toString();
  } catch {
    return value;
  }
}

export function toTehranIsoString(value: Date) {
  const tehranTimestamp = value.getTime() + 3.5 * 60 * 60 * 1000;
  return `${new Date(tehranTimestamp).toISOString().slice(0, -1)}+03:30`;
}

type TorobSourceProduct = {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  price: number | string | { toString(): string };
  stock: number;
  imageUrl?: string | null;
  viscosity?: string | null;
  oilType?: string | null;
  approvals?: string | null;
  originCountry?: string | null;
  packagingSizeLit?: number | string | { toString(): string } | null;
  warranty?: string | null;
  technicalSpecs?: unknown;
  createdAt: Date;
  updatedAt: Date;
  brand: { name: string };
  category: { name: string };
  promotion?: ProductPromotionLike;
};

const INTERNAL_SPEC_KEY = /^(منبع|تاریخ بازبینی)/;

function buildSpecification(product: TorobSourceProduct) {
  const spec: Record<string, string | number> = {
    برند: product.brand.name,
  };
  if (product.viscosity) spec["گرانروی"] = product.viscosity;
  if (product.oilType) spec["نوع روغن"] = product.oilType;
  if (product.approvals) spec["استانداردها"] = product.approvals;
  if (product.originCountry) spec["کشور سازنده"] = product.originCountry;
  if (product.packagingSizeLit != null) {
    const volume = Number(product.packagingSizeLit);
    // Torob's specification values accept strings and integers, not floats.
    if (Number.isFinite(volume)) spec["حجم بسته‌بندی (لیتر)"] = Number.isInteger(volume) ? volume : String(volume);
  }

  if (product.technicalSpecs && typeof product.technicalSpecs === "object" && !Array.isArray(product.technicalSpecs)) {
    for (const [key, value] of Object.entries(product.technicalSpecs as Record<string, unknown>)) {
      // Research provenance (source links, review dates) is internal, not a product spec.
      if (key.length > 100 || INTERNAL_SPEC_KEY.test(key)) continue;
      if (typeof value === "string" && /^https?:\/\//i.test(value.trim())) continue;
      if (typeof value === "string") spec[key] = value;
      else if (typeof value === "number" && Number.isFinite(value)) spec[key] = Number.isInteger(value) ? value : String(value);
    }
  }
  return spec;
}

function torobCategoryName(product: TorobSourceProduct) {
  const searchable = `${product.category.name} ${product.name}`.replace(/\u200c/g, " ");
  if (searchable.includes("روغن موتور")) return "روغن موتور خودرو";
  if (searchable.includes("روغن گیربکس")) return "روغن گیربکس خودرو";
  if (searchable.includes("روغن ترمز")) return "روغن ترمز خودرو";
  if (/اکتان|بنزین مسابقه|مکمل سوخت|بهینه سوخت|سیستم سوخت|انژکتور|کاتالیست/.test(searchable)) {
    return "مکمل سوخت و روغن";
  }
  if (/ضد ?یخ|کولانت|آب رادیاتور/.test(searchable)) return "ضدیخ و آب رادیاتور خودرو";
  if (/شیشه ?شوی/.test(searchable)) return "شیشه شوی خودرو";
  return product.category.name;
}

export function buildTorobProduct(product: TorobSourceProduct, baseUrl: string, now = new Date()) {
  const pricing = getCashPriceBreakdown(product, now);
  // Torob/Torob Pay receives the list price. Direct Zarinpal checkout keeps
  // the lower cash price and applies the derived difference.
  const currentPrice = toTorobRials(pricing.promotionActive ? pricing.cashPrice : pricing.cashListPrice);
  const availability = product.stock > 0 && pricing.cashPrice > 0 && currentPrice > 0;
  const pageUrl = absoluteStorefrontUrl(`/products/${encodeURIComponent(product.slug)}`, baseUrl);
  const productImage = safeImageSrc(product.imageUrl, null);
  const imageLinks = productImage ? [absoluteStorefrontUrl(productImage, baseUrl)] : [];
  const title = !pricing.promotionActive && pricing.displayDiscountAmount > 0
    ? `${product.name} — ۳۰ درصد تخفیف در خرید نقدی`
    : product.name;

  return {
    page_unique: product.id,
    page_url: pageUrl,
    title: title.slice(0, 500),
    subtitle: [product.brand.name, product.viscosity, product.oilType].filter(Boolean).join("، ").slice(0, 500) || undefined,
    // Torob requires zero for unavailable items; a zero-priced available item
    // would be advertised as free. Keep unavailable products in the catalog.
    current_price: availability ? currentPrice : 0,
    ...(availability && pricing.promotionActive && pricing.hasDiscount ? { old_price: toTorobRials(pricing.basePrice) } : {}),
    availability,
    category_name: torobCategoryName(product).slice(0, 200),
    image_links: imageLinks,
    spec: buildSpecification(product),
    guarantee: (product.warranty || "ضمانت اصالت کالا").slice(0, 200),
    ...(product.description ? { short_desc: product.description.replace(/\s+/g, " ").trim().slice(0, 500) } : {}),
    date_added: toTehranIsoString(product.createdAt),
    date_updated: toTehranIsoString(product.updatedAt),
  };
}

export function buildTorobResponse<T>(
  products: T[],
  total: number | null,
  currentPage: number,
  nextCursor?: string | null,
) {
  const response = {
    api_version: TOROB_API_VERSION,
    current_page: currentPage,
    total,
    max_pages: total == null ? null : Math.max(1, Math.ceil(total / TOROB_PAGE_SIZE)),
    products,
  };
  return nextCursor === undefined ? response : { ...response, next_cursor: nextCursor };
}
