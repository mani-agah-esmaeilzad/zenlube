import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma";

import { appendOrderStatusEvent } from "@/lib/commerce";
import { logger } from "@/lib/logger";
import prisma from "@/lib/prisma";
import { settleTorobPayPayment, verifyTorobPayPayment } from "@/lib/payments/torobpay";
import { sendTemplateSms, smsOrderNumber } from "@/lib/sms/service";

export const runtime = "nodejs";

const PAID_ORDER_STATUSES = ["PAID", "PREPARING", "SHIPPED", "DELIVERED"] as const;

function isPaidOrderStatus(status?: string | null) {
  return PAID_ORDER_STATUSES.some((paidStatus) => paidStatus === status);
}

type OrderPaymentItem = { productId: string; quantity: number };

function aggregateOrderItems(items: OrderPaymentItem[]) {
  const quantities = new Map<string, number>();
  for (const item of items) quantities.set(item.productId, (quantities.get(item.productId) ?? 0) + item.quantity);
  return [...quantities.entries()].map(([productId, quantity]) => ({ productId, quantity })).sort((a, b) => a.productId.localeCompare(b.productId));
}

async function lockAndConsumeInventory(tx: Prisma.TransactionClient, items: OrderPaymentItem[]) {
  const aggregated = aggregateOrderItems(items);
  const productIds = aggregated.map((item) => item.productId);
  const lockedProducts = await tx.$queryRaw<Array<{ id: string; stock: number }>>(
    Prisma.sql`SELECT "id", "stock" FROM "Product" WHERE "id" IN (${Prisma.join(productIds)}) ORDER BY "id" FOR UPDATE`,
  );
  const stocks = new Map(lockedProducts.map((product) => [product.id, product.stock]));
  for (const item of aggregated) {
    const stock = stocks.get(item.productId);
    if (stock == null || stock < item.quantity) throw new Error(`موجودی محصول ${item.productId} برای نهایی‌سازی پرداخت کافی نیست.`);
  }
  for (const item of aggregated) {
    const updated = await tx.product.updateMany({ where: { id: item.productId, stock: { gte: item.quantity } }, data: { stock: { decrement: item.quantity } } });
    if (updated.count !== 1) throw new Error(`موجودی محصول ${item.productId} همزمان تغییر کرد.`);
  }
}

async function consumeCouponUsage(tx: Prisma.TransactionClient, couponId: string | null) {
  if (!couponId) return;
  const rows = await tx.$queryRaw<Array<{ id: string; isActive: boolean; startsAt: Date | null; endsAt: Date | null; usageLimit: number | null; usedCount: number }>>(
    Prisma.sql`SELECT "id", "isActive", "startsAt", "endsAt", "usageLimit", "usedCount" FROM "Coupon" WHERE "id" = ${couponId} FOR UPDATE`,
  );
  const coupon = rows[0];
  const now = new Date();
  if (!coupon || !coupon.isActive || (coupon.startsAt && coupon.startsAt > now) || (coupon.endsAt && coupon.endsAt < now) || (coupon.usageLimit != null && coupon.usedCount >= coupon.usageLimit)) {
    throw new Error("ظرفیت کد تخفیف در زمان نهایی‌سازی پرداخت تکمیل شده است.");
  }
  await tx.coupon.update({ where: { id: coupon.id }, data: { usedCount: { increment: 1 } } });
}

async function consumeOnlyOrderedCartQuantities(tx: Prisma.TransactionClient, userId: string, items: OrderPaymentItem[]) {
  const carts = await tx.$queryRaw<Array<{ id: string }>>(Prisma.sql`SELECT "id" FROM "Cart" WHERE "userId" = ${userId} FOR UPDATE`);
  const cart = carts[0];
  if (!cart) return;
  let changed = false;
  for (const item of aggregateOrderItems(items)) {
    const cartItem = await tx.cartItem.findUnique({ where: { cartId_productId: { cartId: cart.id, productId: item.productId } }, select: { id: true, quantity: true } });
    if (!cartItem) continue;
    changed = true;
    if (cartItem.quantity <= item.quantity) await tx.cartItem.delete({ where: { id: cartItem.id } });
    else await tx.cartItem.update({ where: { id: cartItem.id }, data: { quantity: { decrement: item.quantity } } });
  }
  if (changed) await tx.cart.update({ where: { id: cart.id }, data: { version: { increment: 1 }, lastCartSeenAt: null, checkoutStartedAt: null, checkoutLastSeenAt: null } });
}

async function markFailed(orderId: string, transactionId: string, token: string, message: string, payload: Record<string, unknown>) {
  await prisma.$transaction(async (tx) => {
    const locked = await tx.$queryRaw<Array<{ status: string }>>(Prisma.sql`SELECT "status"::text FROM "Order" WHERE "id" = ${orderId} FOR UPDATE`);
    if (isPaidOrderStatus(locked[0]?.status)) return;
    await tx.paymentTransaction.updateMany({ where: { id: transactionId, orderId, authority: token }, data: { status: "failed", errorMessage: message, verifyPayload: payload as Prisma.InputJsonValue, verifyResponse: { error: message } } });
    await tx.paymentEvent.create({ data: { orderId, authority: token, gateway: "TOROBPAY", status: "FAILED", payload: { error: message, ...payload } } });
    await appendOrderStatusEvent(tx, { orderId, status: "PAYMENT_VERIFY_FAILED", title: "تایید پرداخت ترب‌پی ناموفق بود", detail: message });
  });
}

async function markReconciliation(orderId: string, transactionId: string, token: string, message: string, payload: Record<string, unknown>) {
  await prisma.$transaction(async (tx) => {
    await tx.paymentTransaction.updateMany({ where: { id: transactionId, orderId, authority: token }, data: { status: "reconciliation_required", errorMessage: message, verifyPayload: payload as Prisma.InputJsonValue, verifyResponse: { error: message } } });
    await tx.paymentEvent.create({ data: { orderId, authority: token, gateway: "TOROBPAY", status: "RECONCILIATION_REQUIRED", payload: { error: message, ...payload } } });
    await appendOrderStatusEvent(tx, { orderId, status: "PAYMENT_RECONCILIATION_REQUIRED", title: "پرداخت ترب‌پی تایید شد؛ سفارش در حال بررسی است", detail: "پرداخت در ترب‌پی انجام شده اما نهایی‌سازی داخلی نیاز به بررسی دارد." });
  });
}

async function handleCallback(request: NextRequest, body: URLSearchParams) {
  const orderId = request.nextUrl.searchParams.get("orderId");
  const token = body.get("paymentToken") ?? body.get("token");
  const transactionId = body.get("transactionId");
  const state = (body.get("state") ?? "FAILED").toUpperCase();
  if (!orderId || !transactionId || !state) return NextResponse.redirect(new URL("/cart/checkout/failure?reason=missing", request.url));

  const transaction = await prisma.paymentTransaction.findFirst({ where: { orderId, gateway: "torobpay" }, orderBy: { createdAt: "desc" }, include: { order: { include: { items: true } } } });
  const order = transaction?.order;
  const paymentToken = token ?? transaction?.authority;
  if (!transaction || !order || !paymentToken || transaction.orderId !== orderId || transaction.authority !== paymentToken) {
    return NextResponse.redirect(new URL(`/cart/checkout/failure?reason=not-found&orderId=${encodeURIComponent(orderId)}`, request.url));
  }
  if (isPaidOrderStatus(order.status)) return NextResponse.redirect(new URL(`/cart/checkout/success?orderId=${order.id}`, request.url));

  if (state !== "OK") {
    await markFailed(order.id, transaction.id, paymentToken, "پرداخت ترب‌پی توسط کاربر تکمیل نشد.", Object.fromEntries(body.entries()));
    return NextResponse.redirect(new URL(`/cart/checkout/failure?reason=cancelled&orderId=${order.id}`, request.url));
  }

  try {
    const verifiedTransactionId = await verifyTorobPayPayment(paymentToken);
    const settledTransactionId = await settleTorobPayPayment(paymentToken);
    const refId = settledTransactionId ?? verifiedTransactionId ?? transactionId;
    const didTransition = await prisma.$transaction(async (tx) => {
      const locked = await tx.$queryRaw<Array<{ status: string }>>(Prisma.sql`SELECT "status"::text FROM "Order" WHERE "id" = ${order.id} FOR UPDATE`);
      if (isPaidOrderStatus(locked[0]?.status)) return false;
      if (locked[0]?.status !== "PENDING") throw new Error("وضعیت سفارش اجازه نهایی‌سازی پرداخت را نمی‌دهد.");
      const fresh = await tx.paymentTransaction.findUnique({ where: { id: transaction.id } });
      if (!fresh || fresh.authority !== paymentToken) throw new Error("تراکنش ترب‌پی پیدا نشد.");
      const freshOrder = await tx.order.findUnique({ where: { id: order.id }, include: { items: true } });
      if (!freshOrder) throw new Error("سفارش پیدا نشد.");
      await lockAndConsumeInventory(tx, freshOrder.items);
      await consumeCouponUsage(tx, freshOrder.couponId);
      await consumeOnlyOrderedCartQuantities(tx, freshOrder.userId, freshOrder.items);
      await tx.paymentTransaction.update({ where: { id: transaction.id }, data: { status: "paid", refId, paidAt: new Date(), verifyPayload: Object.fromEntries(body.entries()), verifyResponse: { verifiedTransactionId, settledTransactionId } } });
      const updated = await tx.order.updateMany({ where: { id: order.id, status: "PENDING", paidAt: null }, data: { status: "PAID", paymentRefId: refId, paidAt: new Date() } });
      if (updated.count !== 1) throw new Error("وضعیت سفارش همزمان تغییر کرد.");
      await tx.paymentEvent.create({ data: { orderId: order.id, authority: paymentToken, gateway: "TOROBPAY", status: "PAID", payload: { refId, verifiedTransactionId, settledTransactionId } } });
      await appendOrderStatusEvent(tx, { orderId: order.id, status: "PAID", title: "پرداخت ترب‌پی موفق", detail: `پرداخت با شناسه ${refId} تایید شد.` });
      return true;
    });
    if (didTransition) await sendTemplateSms(order.phone, "payment_success", { orderNumber: smsOrderNumber(order.id) }, { eventType: "payment_success", dedupeKey: `payment_success:${order.id}:${paymentToken}` }).catch((error) => logger.warn("TorobPay success SMS failed", { orderId: order.id, error: error instanceof Error ? error.message : "unknown" }));
    return NextResponse.redirect(new URL(`/cart/checkout/success?orderId=${order.id}`, request.url));
  } catch (error) {
    const message = error instanceof Error ? error.message : "تایید پرداخت ترب‌پی ناموفق بود.";
    await markReconciliation(order.id, transaction.id, paymentToken, message, Object.fromEntries(body.entries())).catch(() => undefined);
    return NextResponse.redirect(new URL(`/cart/checkout/success?orderId=${order.id}&review=1`, request.url));
  }
}

export async function POST(request: NextRequest) {
  return handleCallback(request, new URLSearchParams(await request.text()));
}

export async function GET(request: NextRequest) {
  return handleCallback(request, request.nextUrl.searchParams);
}
