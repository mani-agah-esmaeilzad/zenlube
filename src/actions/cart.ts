"use server";

import { revalidatePath } from "next/cache";
import prisma from "@/lib/prisma";
import { resolveProductPricing } from "@/lib/pricing";
import { isStorefrontVisibleProduct } from "@/lib/storefront-visibility";
import { cartItemSchema } from "@/lib/validators";
import { getAppSession } from "@/lib/session";

type SessionWithUserId = {
  user: {
    id: string;
    role?: string | null;
    [key: string]: unknown;
  };
  [key: string]: unknown;
};

const AUTH_REQUIRED_MESSAGE = "برای مدیریت سبد خرید ابتدا وارد شوید.";

async function requireSession(): Promise<SessionWithUserId> {
  const session = await getAppSession();
  const userId = (session as { user?: { id?: string } } | null)?.user?.id;

  if (!session || !userId) {
    throw new Error(AUTH_REQUIRED_MESSAGE);
  }

  const baseSession = session as { user?: Record<string, unknown> };

  return {
    ...session,
    user: {
      ...(baseSession.user ?? {}),
      id: userId,
    },
  } as SessionWithUserId;
}

export async function markCartActivityAction(stage: "cart" | "checkout") {
  try {
    const session = await requireSession();
    if (stage !== "cart" && stage !== "checkout") return { success: false };

    const now = new Date();
    if (stage === "checkout") {
      await prisma.$transaction([
        prisma.cart.updateMany({
          where: { userId: session.user.id, checkoutStartedAt: null, items: { some: {} } },
          data: { checkoutStartedAt: now },
        }),
        prisma.cart.updateMany({
          where: { userId: session.user.id, items: { some: {} } },
          data: { lastCartSeenAt: now, checkoutLastSeenAt: now },
        }),
      ]);
    } else {
      await prisma.cart.updateMany({
        where: { userId: session.user.id, items: { some: {} } },
        data: {
          lastCartSeenAt: now,
          checkoutStartedAt: null,
          checkoutLastSeenAt: null,
        },
      });
    }

    return { success: true };
  } catch {
    return { success: false };
  }
}

export async function addToCartAction(input: { productId: string; variantId?: string | null; quantity?: number }) {
  try {
    const session = await requireSession();

    const parsed = cartItemSchema.safeParse({
      productId: input.productId,
      quantity: input.quantity ?? 1,
    });

    if (!parsed.success) {
      return { success: false, errors: parsed.error.flatten().fieldErrors };
    }

    const { productId, quantity } = parsed.data;

    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: { id: true, slug: true, stock: true, price: true, promotion: true, variants: { where: { isActive: true }, orderBy: [{ isDefault: "desc" }, { displayOrder: "asc" }] } },
    });

    if (!isStorefrontVisibleProduct(product)) {
      return { success: false, message: "این محصول در فروشگاه پیدا نشد." };
    }

    const selectedVariant = input.variantId ? product.variants.find((variant) => variant.id === input.variantId) : product.variants[0];
    const stock = selectedVariant ? selectedVariant.stock : product.stock;
    const variantPrice = selectedVariant?.discountedPrice ?? selectedVariant?.regularPrice;
    const resolvedPrice = variantPrice != null ? Number(variantPrice) : resolveProductPricing(product).effectivePrice;
    if (resolvedPrice <= 0) {
      return { success: false, message: "قیمت این محصول هنوز برای خرید نهایی نشده است." };
    }

    if (stock < quantity) {
      return { success: false, message: "موجودی این محصول کافی نیست." };
    }

    const added = await prisma.$transaction(async (tx) => {
      const cart = await tx.cart.upsert({
        where: { userId: session.user.id },
        update: {
          lastCartSeenAt: new Date(),
          checkoutStartedAt: null,
          checkoutLastSeenAt: null,
        },
        create: { userId: session.user.id, lastCartSeenAt: new Date() },
      });

      const existingItem = await tx.cartItem.findFirst({
        where: { cartId: cart.id, productId, variantId: selectedVariant?.id ?? null },
        select: { id: true, quantity: true },
      });
      if ((existingItem?.quantity ?? 0) + quantity > stock) {
        return false;
      }

      await tx.cart.update({
        where: { id: cart.id },
        data: {
          version: { increment: 1 },
          lastCartSeenAt: new Date(),
          checkoutStartedAt: null,
          checkoutLastSeenAt: null,
        },
      });

      if (existingItem) {
        await tx.cartItem.update({ where: { id: existingItem.id }, data: { quantity: { increment: quantity } } });
      } else {
        await tx.cartItem.create({ data: { cartId: cart.id, productId, variantId: selectedVariant?.id, quantity } });
      }

      return true;
    });

    if (!added) {
      return { success: false, message: "تعداد این محصول در سبد از موجودی انبار بیشتر می‌شود." };
    }

    revalidatePath("/cart");
    return { success: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : "خطای ناشناخته‌ای رخ داد.";
    return {
      success: false,
      code: message === AUTH_REQUIRED_MESSAGE ? ("AUTH_REQUIRED" as const) : undefined,
      message,
    };
  }
}

export async function updateCartItemAction(input: { productId: string; variantId?: string | null; quantity: number }) {
  try {
    const session = await requireSession();

    const parsed = cartItemSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, errors: parsed.error.flatten().fieldErrors };
    }

    const cart = await prisma.cart.findUnique({
      where: { userId: session.user.id },
    });

    if (!cart) {
      return { success: false, message: "سبد خرید یافت نشد." };
    }

    const product = await prisma.product.findUnique({
      where: { id: parsed.data.productId },
      select: { slug: true, stock: true, price: true, promotion: true, variants: { where: { isActive: true } } },
    });

    const variant = input.variantId ? product?.variants.find((item) => item.id === input.variantId) : null;
    const stock = variant?.stock ?? product?.stock ?? 0;
    const price = variant ? Number(variant.discountedPrice ?? variant.regularPrice ?? 0) : (product ? resolveProductPricing(product).effectivePrice : 0);
    if (!isStorefrontVisibleProduct(product) || price <= 0) {
      return { success: false, message: "این محصول در حال حاضر قابل خرید نیست." };
    }

    if (stock < parsed.data.quantity) {
      return { success: false, message: "موجودی این محصول کافی نیست." };
    }

    await prisma.$transaction(async (tx) => {
      await tx.cart.update({
        where: { id: cart.id },
        data: {
          version: { increment: 1 },
          lastCartSeenAt: new Date(),
          checkoutStartedAt: null,
          checkoutLastSeenAt: null,
        },
      });
      const item = await tx.cartItem.findFirst({ where: { cartId: cart.id, productId: parsed.data.productId, variantId: input.variantId ?? null }, select: { id: true } });
      if (!item) throw new Error("آیتم سبد خرید یافت نشد.");
      await tx.cartItem.update({ where: { id: item.id }, data: { quantity: parsed.data.quantity } });
    });

    revalidatePath("/cart");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "خطای ناشناخته‌ای رخ داد.",
    };
  }
}

export async function removeCartItemAction(productId: string, variantId?: string | null) {
  try {
    const session = await requireSession();

    const cart = await prisma.cart.findUnique({
      where: { userId: session.user.id },
    });

    if (!cart) {
      return { success: false, message: "سبد خرید یافت نشد." };
    }

    await prisma.$transaction(async (tx) => {
      await tx.cart.update({
        where: { id: cart.id },
        data: {
          version: { increment: 1 },
          lastCartSeenAt: new Date(),
          checkoutStartedAt: null,
          checkoutLastSeenAt: null,
        },
      });
      const item = await tx.cartItem.findFirst({ where: { cartId: cart.id, productId, variantId: variantId ?? null }, select: { id: true } });
      if (!item) throw new Error("آیتم سبد خرید یافت نشد.");
      await tx.cartItem.delete({ where: { id: item.id } });
    });

    revalidatePath("/cart");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "خطای ناشناخته‌ای رخ داد.",
    };
  }
}

export async function clearCartAction() {
  try {
    const session = await requireSession();

    const cart = await prisma.cart.findUnique({
      where: { userId: session.user.id },
    });

    if (!cart) {
      return { success: false, message: "سبد خرید خالی است." };
    }

    await prisma.$transaction(async (tx) => {
      await tx.cart.update({
        where: { id: cart.id },
        data: {
          version: { increment: 1 },
          lastCartSeenAt: new Date(),
          checkoutStartedAt: null,
          checkoutLastSeenAt: null,
        },
      });
      await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
    });

    revalidatePath("/cart");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "خطای ناشناخته‌ای رخ داد.",
    };
  }
}
