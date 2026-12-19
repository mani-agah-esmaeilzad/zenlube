import { redirect } from "next/navigation";
import { randomUUID } from "node:crypto";

import { CheckoutForm } from "@/components/cart/checkout-form";
import { CartActivityTracker } from "@/components/cart/cart-activity-tracker";
import { StorefrontPageIntro } from "@/components/ui/storefront-page-intro";
import { config } from "@/lib/config";
import prisma from "@/lib/prisma";
import { getCashPriceBreakdown } from "@/lib/pricing";
import { getTorobPayEligibility, isTorobPayConfigured } from "@/lib/payments/torobpay";
import { getShippingRolloutState } from "@/lib/shipping/rollout";
import { formatPrice } from "@/lib/utils";
import { getAppSession } from "@/lib/session";

export const revalidate = 0;

export default async function CheckoutPage() {
  const session = await getAppSession();
  const user = (session as { user?: { id?: string; email?: string | null; name?: string | null; phone?: string | null } } | null)?.user;

  if (!user?.id) {
    redirect("/cart");
  }

  const [cart, defaultAddress, addresses, shippingRollout] = await Promise.all([
    prisma.cart.findUnique({
      where: { userId: user.id },
      include: {
        items: {
          include: {
            product: { select: { id: true, name: true, price: true, promotion: true } },
          },
        },
      },
    }),
    prisma.userAddress.findFirst({ where: { userId: user.id, isDefault: true } }),
    prisma.userAddress.findMany({
      where: { userId: user.id },
      orderBy: [{ isDefault: "desc" }, { updatedAt: "desc" }],
    }),
    getShippingRolloutState(),
  ]);

  if (!cart || cart.items.length === 0) {
    redirect("/cart");
  }

  const defaults = {
    fullName: defaultAddress?.fullName ?? user.name ?? "",
    email: user.email ?? "",
    phone: defaultAddress?.phone ?? user.phone ?? "",
    address1: defaultAddress?.address1 ?? "",
    address2: defaultAddress?.address2 ?? "",
    city: defaultAddress?.city ?? "",
    province: defaultAddress?.province ?? "",
    cityCode: defaultAddress?.cityCode ?? "",
    provinceCode: defaultAddress?.provinceCode ?? "",
    postalCode: defaultAddress?.postalCode ?? "",
  };

  const items = cart.items.map((item) => {
    const pricing = getCashPriceBreakdown(item.product);
    return {
      id: item.id,
      name: item.product.name,
      quantity: item.quantity,
      price: pricing.cashPrice,
      torobPrice: pricing.cashListPrice,
    };
  });

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const torobPaySubtotal = items.reduce((sum, item) => sum + item.torobPrice * item.quantity, 0);
  let torobPayEnabled = false;
  if (isTorobPayConfigured()) {
    try {
      torobPayEnabled = (await getTorobPayEligibility(torobPaySubtotal)).eligible;
    } catch {
      torobPayEnabled = false;
    }
  }

  return (
    <div className="container-zen space-y-5 py-5 sm:space-y-6 sm:py-6 md:py-8">
      <CartActivityTracker stage="checkout" />
      <StorefrontPageIntro
        compact
        description="اطلاعات ارسال را تکمیل و خلاصهٔ سفارش را بررسی کنید؛ سپس به درگاه پرداخت منتقل می‌شوید."
        meta={`جمع سبد خرید: ${formatPrice(subtotal)}`}
        title="تأیید و پرداخت سفارش"
        tone="plain"
      />

      <CheckoutForm
        items={items}
        defaults={defaults}
        checkoutIdempotencyKey={randomUUID()}
        shippingMode={shippingRollout.mode}
        shippingFulfillmentMode={config.SHIPPING_FULFILLMENT_MODE}
        torobPayEnabled={torobPayEnabled}
        addresses={addresses.map((address) => ({
          id: address.id,
          label: address.label,
          fullName: address.fullName,
          phone: address.phone,
          address1: address.address1,
          address2: address.address2,
          city: address.city,
          province: address.province,
          cityCode: address.cityCode,
          provinceCode: address.provinceCode,
          postalCode: address.postalCode,
          isDefault: address.isDefault,
        }))}
      />
    </div>
  );
}
