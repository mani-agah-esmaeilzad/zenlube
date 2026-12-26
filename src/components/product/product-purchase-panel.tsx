"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { AddToCartButton } from "@/components/product/add-to-cart-button";
import { QuantitySelector } from "@/components/product/quantity-selector";
import { WishlistButton } from "@/components/product/wishlist-button";
import { formatProductCardPrice } from "@/lib/product-card-content";

type ProductPurchasePanelProps = {
  compareHref: string;
  estimatedDeliveryLabel?: string | null;
  isAvailable: boolean;
  originalPrice?: number | null;
  price: number | string | { toString(): string };
  promotionLabel?: string | null;
  productId: string;
  stock: number;
  wishlistActive?: boolean;
  variants?: Array<{
    id: string;
    title: string;
    stock: number;
    regularPrice: number | null;
    discountedPrice: number | null;
    isDefault: boolean;
    barcode?: string | null;
    gtin?: string | null;
    mpn?: string | null;
    sku?: string | null;
  }>;
};

const benefits = [
  "تضمین اصالت کالا",
  "ارسال به سراسر کشور",
  "بسته‌بندی مناسب برای حمل",
  "پشتیبانی برای انتخاب محصول",
] as const;

export function ProductPurchasePanel({
  compareHref,
  estimatedDeliveryLabel,
  isAvailable,
  originalPrice,
  price,
  promotionLabel,
  productId,
  stock,
  wishlistActive = false,
  variants = [],
}: ProductPurchasePanelProps) {
  const [quantity, setQuantity] = useState(1);
  const defaultVariant = variants.find((variant) => variant.isDefault) ?? variants[0] ?? null;
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(defaultVariant?.id ?? null);
  const selectedVariant = variants.find((variant) => variant.id === selectedVariantId) ?? null;
  const selectedPrice = selectedVariant?.discountedPrice ?? selectedVariant?.regularPrice ?? Number(price);
  const selectedStock = selectedVariant?.stock ?? stock;
  const selectedAvailable = selectedStock > 0 && selectedPrice > 0;
  const finalPrice = useMemo(() => formatProductCardPrice(Number(selectedPrice)), [selectedPrice]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    const requestedVariant = url.searchParams.get("variant");
    if (requestedVariant && variants.some((variant) => variant.id === requestedVariant) && requestedVariant !== selectedVariantId) {
      setSelectedVariantId(requestedVariant);
      return;
    }
    if (!selectedVariantId) return;
    url.searchParams.set("variant", selectedVariantId);
    window.history.replaceState({}, "", url);
  }, [selectedVariantId, variants]);

  return (
    <>
      <section className="product-purchase-panel rounded-2xl border border-border bg-white px-4 py-4 shadow-[0_12px_28px_rgba(17,24,39,0.05)] sm:px-5 sm:py-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          {selectedAvailable && isAvailable ? (
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-xs font-bold text-text-muted">قیمت نهایی</p>
                {promotionLabel ? (
                  <span className="rounded-full bg-amber-100 px-2 py-1 text-[10px] font-black text-amber-800">
                    {promotionLabel}
                  </span>
                ) : null}
              </div>
                {originalPrice && originalPrice > Number(selectedPrice) ? (
                <del className="mt-2 block text-xs font-bold text-text-soft">
                  {formatProductCardPrice(Number(originalPrice))} <span className="mr-1 text-[10px]">ریال</span>
                </del>
              ) : null}
              <p className="mt-2 text-2xl font-black text-text-strong sm:text-[2rem]">
                {finalPrice} <span className="mr-1 text-sm font-bold text-text-muted">ریال</span>
              </p>
              {estimatedDeliveryLabel ? (
                <p className="mt-2 text-xs font-bold text-success">{estimatedDeliveryLabel}</p>
              ) : null}
            </div>
          ) : null}

          <span
            className={`inline-flex items-center gap-2 text-xs font-extrabold ${
            selectedAvailable && isAvailable ? "text-emerald-700" : "text-[#D92D20]"
            }`}
          >
            <span aria-hidden="true" className={`h-2 w-2 rounded-full ${selectedAvailable && isAvailable ? "bg-emerald-600" : "bg-[#D92D20]"}`} />
            {selectedAvailable && isAvailable ? `${selectedStock.toLocaleString("fa-IR")} عدد موجود` : "ناموجود"}
          </span>
        </div>

        {variants.length ? (
          <div className="mt-4">
            <p className="text-xs font-bold text-text-muted">انتخاب حجم / بسته‌بندی</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {variants.map((variant) => (
                <button
                  key={variant.id}
                  type="button"
                  onClick={() => { setSelectedVariantId(variant.id); setQuantity(1); }}
                  className={`rounded-xl border px-3 py-2 text-xs font-extrabold transition ${selectedVariantId === variant.id ? "border-primary-accent-strong bg-amber-50 text-amber-900" : "border-border text-text-muted hover:border-primary-accent"}`}
                >
                  {variant.title} · {formatProductCardPrice(Number(variant.discountedPrice ?? variant.regularPrice ?? 0))} ریال
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {selectedVariant && (selectedVariant.sku || selectedVariant.barcode || selectedVariant.gtin || selectedVariant.mpn) ? (
          <dl className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-text-muted">
            {selectedVariant.sku ? <div><dt className="inline font-bold">SKU: </dt><dd className="inline" dir="ltr">{selectedVariant.sku}</dd></div> : null}
            {selectedVariant.barcode ? <div><dt className="inline font-bold">بارکد: </dt><dd className="inline" dir="ltr">{selectedVariant.barcode}</dd></div> : null}
            {selectedVariant.gtin ? <div><dt className="inline font-bold">GTIN: </dt><dd className="inline" dir="ltr">{selectedVariant.gtin}</dd></div> : null}
            {selectedVariant.mpn ? <div><dt className="inline font-bold">MPN: </dt><dd className="inline" dir="ltr">{selectedVariant.mpn}</dd></div> : null}
          </dl>
        ) : null}

        <div className="mt-5 flex flex-col gap-3 min-[430px]:flex-row">
          {selectedAvailable && isAvailable ? (
            <QuantitySelector
              className="min-[430px]:shrink-0"
              max={Math.max(selectedStock, 1)}
              onChange={setQuantity}
              value={quantity}
            />
          ) : null}
          <AddToCartButton className="w-full" disabled={!isAvailable || !selectedAvailable} productId={productId} variantId={selectedVariantId} quantity={quantity} size="lg" />
        </div>

        <div className="mt-3 flex items-center gap-2">
          <Link
            aria-label="افزودن این محصول به مقایسه"
            className="inline-flex min-h-11 items-center px-2 text-sm font-extrabold text-primary-accent-strong transition hover:text-primary-accent"
            href={compareHref}
          >
            مقایسه
          </Link>
          <WishlistButton compact productId={productId} initialActive={wishlistActive} className="!size-11 !rounded-lg" />
          <button
            aria-label="اشتراک‌گذاری محصول"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-white text-text transition hover:bg-surface-secondary hover:text-primary-accent-strong"
            onClick={() => {
              if (typeof navigator !== "undefined" && navigator.share) {
                navigator.share({ url: window.location.href }).catch(() => undefined);
              }
            }}
            type="button"
          >
            <ShareIcon className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 grid gap-2 border-t border-border pt-4 text-sm text-text min-[420px]:grid-cols-2">
          {benefits.map((benefit) => (
            <div key={benefit} className="flex items-center gap-2">
              <CheckIcon className="h-4 w-4 shrink-0 text-primary-accent-strong" />
              <span>{benefit}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom,0px)+4.65rem)] z-40 border-t border-border bg-white px-4 py-2.5 shadow-[0_-8px_24px_rgba(17,24,39,0.08)] lg:hidden">
        <div className="flex items-center gap-3">
          {selectedAvailable && isAvailable ? (
            <div className="min-w-0 shrink-0">
              <p className="text-[11px] font-bold text-text-muted">قیمت</p>
                {originalPrice && originalPrice > Number(selectedPrice) ? (
                <del className="block text-[10px] font-bold text-text-soft">
                  {formatProductCardPrice(Number(originalPrice))} <span className="mr-1">ریال</span>
                </del>
              ) : null}
              <p className="mt-1 text-sm font-black text-text-strong">
                {finalPrice} <span className="mr-1 text-[10px] font-bold text-text-muted">ریال</span>
              </p>
            </div>
          ) : null}
          <AddToCartButton className="w-full" disabled={!isAvailable || !selectedAvailable} productId={productId} variantId={selectedVariantId} quantity={quantity} size="md" />
        </div>
      </div>
    </>
  );
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} viewBox="0 0 24 24">
      <path d="m5 13 4 4L19 7" />
    </svg>
  );
}

function ShareIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} viewBox="0 0 24 24">
      <path d="M16 8a3 3 0 1 0-2.7-4.3L7.9 7a3 3 0 0 0 0 4l5.4 3.3A3 3 0 1 0 14 16a3 3 0 0 0-.2-1l-5.3-3.2a3 3 0 0 0 0-3.6l5.4-3.2A3 3 0 0 0 16 8Z" />
    </svg>
  );
}
