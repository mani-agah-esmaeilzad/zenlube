import { Prisma } from "@/generated/prisma";
import prisma from "@/lib/prisma";
import { buildArchivedProductSlug } from "@/lib/storefront-visibility";
import type { AdminCarQuestion, AdminProductQuestion } from "./types";

export async function saveAuthor(data: {
  id?: string; fullName: string; slug: string; profilePhoto?: string; photoAlt?: string; photoTitle?: string; shortBio?: string; biography?: string; jobTitle?: string; expertise: string[]; socialLinks?: unknown; website?: string; seoTitle?: string; metaDescription?: string; noIndex: boolean; isActive: boolean;
}) {
  const { id, ...rest } = data;
  const payload = { ...rest, socialLinks: rest.socialLinks ?? Prisma.JsonNull, profilePhoto: rest.profilePhoto ?? null, photoAlt: rest.photoAlt ?? null, photoTitle: rest.photoTitle ?? null, shortBio: rest.shortBio ?? null, biography: rest.biography ?? null, jobTitle: rest.jobTitle ?? null, website: rest.website ?? null, seoTitle: rest.seoTitle ?? null, metaDescription: rest.metaDescription ?? null } satisfies Prisma.AuthorUncheckedCreateInput;
  if (id) return prisma.author.update({ where: { id }, data: payload });
  return prisma.author.create({ data: payload });
}

export async function deleteAuthor(id: string, replacementId?: string) {
  const posts = await prisma.blogPost.count({ where: { authorId: id } });
  if (posts && !replacementId) throw new Error("این نویسنده مقاله دارد؛ ابتدا نویسنده جایگزین انتخاب کنید.");
  if (posts && replacementId) await prisma.blogPost.updateMany({ where: { authorId: id }, data: { authorId: replacementId } });
  return prisma.author.delete({ where: { id } });
}

export async function saveHomepageBlock(data: { id?: string; type: "HERO" | "SLIDER" | "BANNER" | "CATEGORIES" | "FEATURED_PRODUCTS" | "BESTSELLERS" | "NEW_PRODUCTS" | "BRANDS" | "VEHICLE_SEARCH" | "ARTICLES" | "FAQ" | "VIDEO" | "AUDIO" | "SEO_TEXT"; title?: string; description?: string; imageUrl?: string; imageAlt?: string; imageTitle?: string; settings?: string; buttonLabel?: string; buttonHref?: string; selectionMode?: "MANUAL" | "AUTOMATIC"; displayLimit?: number; sortOrder: number; isActive: boolean; desktopVisible: boolean; mobileVisible: boolean; status: "DRAFT" | "PUBLISHED" }) {
  const { id, ...rest } = data;
  const payload = { ...rest, title: rest.title ?? null, description: rest.description ?? null, imageUrl: rest.imageUrl ?? null, imageAlt: rest.imageAlt ?? null, imageTitle: rest.imageTitle ?? null, settings: rest.settings ? JSON.parse(rest.settings) : null } satisfies Prisma.HomepageBlockUncheckedCreateInput;
  if (id) return prisma.homepageBlock.update({ where: { id }, data: payload });
  return prisma.homepageBlock.create({ data: payload });
}

export async function deleteHomepageBlock(id: string) { return prisma.homepageBlock.delete({ where: { id } }); }

export type AnswerQuestionPayload = {
  questionId: string;
  answer: string;
  markAnswered: boolean;
};

export async function saveCategory(data: {
  id?: string;
  name: string;
  slug: string;
  description?: string | null;
  imageUrl?: string | null;
  imageAlt?: string | null;
  imageTitle?: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  h1?: string | null;
  topContent?: string | null;
  bottomContent?: string | null;
  canonicalUrl?: string | null;
  noIndex?: boolean;
  visibilityMode?: "AUTO" | "ALWAYS" | "HIDDEN";
  showInNavigation?: boolean;
  showInFooter?: boolean;
  showOnHomepage?: boolean;
  sortOrder?: number;
}) {
  const { id, ...payload } = data;
  if (id) {
    await prisma.category.update({
      where: { id },
      data: payload,
    });
    return;
  }

  await prisma.category.create({ data: payload });
}

export async function saveBrand(data: {
  id?: string;
  name: string;
  slug: string;
  description?: string | null;
  imageUrl?: string | null;
  website?: string | null;
}) {
  const { id, ...payload } = data;
  if (id) {
    await prisma.brand.update({
      where: { id },
      data: payload,
    });
    return;
  }

  await prisma.brand.create({ data: payload });
}

export async function saveCar(data: {
  id?: string;
  slug: string;
  manufacturer: string;
  model: string;
  isActive: boolean;
  generation?: string | null;
  engineCode?: string | null;
  engineType?: string | null;
  yearFrom?: number | null;
  yearTo?: number | null;
  oilCapacityLit?: number | null;
  viscosity?: string | null;
  specification?: string | null;
  imageUrl?: string | null;
  overviewDetails?: string | null;
  engineDetails?: string | null;
  gearboxDetails?: string | null;
  maintenanceInfo?: string | null;
}) {
  const { id, ...payload } = data;
  const sharedData = {
    slug: payload.slug,
    manufacturer: payload.manufacturer,
    model: payload.model,
    isActive: payload.isActive,
    generation: payload.generation ?? null,
    engineCode: payload.engineCode ?? null,
    engineType: payload.engineType ?? null,
    yearFrom: payload.yearFrom ?? null,
    yearTo: payload.yearTo ?? null,
    oilCapacityLit: payload.oilCapacityLit != null ? new Prisma.Decimal(payload.oilCapacityLit) : null,
    viscosity: payload.viscosity ?? null,
    specification: payload.specification ?? null,
    imageUrl: payload.imageUrl ?? null,
    overviewDetails: payload.overviewDetails ?? null,
    engineDetails: payload.engineDetails ?? null,
    gearboxDetails: payload.gearboxDetails ?? null,
    maintenanceInfo: payload.maintenanceInfo ?? null,
  } satisfies Prisma.CarUncheckedCreateInput;

  if (id) {
    await prisma.car.update({
      where: { id },
      data: sharedData,
    });
    return;
  }

  await prisma.car.create({ data: sharedData });
}

export async function saveProduct(data: {
  id?: string;
  slug: string;
  name: string;
  sku?: string | null;
  description?: string | null;
  price: number;
  stock: number;
  viscosity?: string | null;
  oilType?: string | null;
  imageUrl?: string | null;
  isFeatured?: boolean;
  categoryId: string;
  brandId: string;
  carIds?: string[];
  requiresShipping: boolean;
  shippingWeightGrams?: number | null;
  shippingDimensionsMode: "DEFAULT" | "CUSTOM";
  shippingLengthCm?: number | null;
  shippingWidthCm?: number | null;
  shippingHeightCm?: number | null;
  shippingRestrictedCarriers?: ("POST" | "TIPAX")[];
  shippingIsLiquid: boolean;
}) {
  const { id, carIds = [], ...payload } = data;
  await prisma.$transaction(async (tx) => {
    const sharedData = {
      ...payload,
      price: new Prisma.Decimal(payload.price),
    } satisfies Prisma.ProductUncheckedCreateInput;

    const product = id
      ? await tx.product.update({
          where: { id },
          data: {
            ...sharedData,
            carMappings: { deleteMany: {} },
          },
        })
      : await tx.product.create({ data: sharedData });

    if (carIds.length > 0) {
      await tx.productCar.createMany({
        data: carIds.map((carId) => ({ productId: product.id, carId })),
        skipDuplicates: true,
      });
    }
  });
}

export async function saveProductPromotion(data: {
  productId: string;
  kind: "SALE" | "OCTANE" | "RACING_FUEL";
  label?: string | null;
  specialPrice?: number | null;
  startsAt?: Date | null;
  endsAt?: Date | null;
  sortOrder: number;
  isActive: boolean;
}) {
  return prisma.productPromotion.upsert({
    where: { productId: data.productId },
    update: {
      kind: data.kind,
      label: data.label ?? null,
      specialPrice: data.specialPrice != null ? new Prisma.Decimal(data.specialPrice) : null,
      startsAt: data.startsAt ?? null,
      endsAt: data.endsAt ?? null,
      sortOrder: data.sortOrder,
      isActive: data.isActive,
    },
    create: {
      productId: data.productId,
      kind: data.kind,
      label: data.label ?? null,
      specialPrice: data.specialPrice != null ? new Prisma.Decimal(data.specialPrice) : null,
      startsAt: data.startsAt ?? null,
      endsAt: data.endsAt ?? null,
      sortOrder: data.sortOrder,
      isActive: data.isActive,
    },
    include: { product: { select: { name: true, slug: true } } },
  });
}

export async function deleteProductPromotion(promotionId: string) {
  return prisma.productPromotion.delete({
    where: { id: promotionId },
    include: { product: { select: { name: true, slug: true } } },
  });
}

export async function updateProductCommerce(data: { productId: string; price: number; stock: number }) {
  return prisma.product.update({
    where: { id: data.productId },
    data: {
      price: new Prisma.Decimal(data.price),
      stock: data.stock,
    },
    select: { id: true, name: true, slug: true, price: true, stock: true },
  });
}

export async function deleteProduct(productId: string) {
  const orderItemCount = await prisma.orderItem.count({ where: { productId } });

  if (orderItemCount > 0) {
    await prisma.$transaction([
      prisma.cartItem.deleteMany({ where: { productId } }),
      prisma.productCar.deleteMany({ where: { productId } }),
      prisma.product.updateMany({
        where: { id: productId },
        data: {
          slug: buildArchivedProductSlug(productId),
          sku: null,
          name: `حذف‌شده ${productId.slice(-6)}`,
          description: null,
          imageUrl: null,
          stock: 0,
          isFeatured: false,
          isBestseller: false,
        },
      }),
    ]);
    return { mode: "archived" as const };
  }

  await prisma.product.deleteMany({ where: { id: productId } });
  return { mode: "deleted" as const };
}

export async function countProductsByBrand(brandId: string) {
  return prisma.product.count({ where: { brandId } });
}

export async function deleteBrand(brandId: string) {
  await prisma.brand.deleteMany({ where: { id: brandId } });
}

export async function countProductsByCategory(categoryId: string) {
  return prisma.product.count({ where: { categoryId } });
}

export async function deleteCategory(categoryId: string) {
  await prisma.category.deleteMany({ where: { id: categoryId } });
}

export async function upsertMaintenanceTask(data: {
  carId: string;
  title: string;
  description?: string | null;
  intervalKm?: number | null;
  intervalMonths?: number | null;
  priority: number;
  recommendedProductSlugs: string[];
}) {
  await prisma.carMaintenanceTask.upsert({
    where: {
      carId_title: {
        carId: data.carId,
        title: data.title,
      },
    },
    update: {
      description: data.description,
      intervalKm: data.intervalKm ?? null,
      intervalMonths: data.intervalMonths ?? null,
      priority: data.priority,
      recommendedProductSlugs: data.recommendedProductSlugs,
    },
    create: {
      carId: data.carId,
      title: data.title,
      description: data.description,
      intervalKm: data.intervalKm ?? null,
      intervalMonths: data.intervalMonths ?? null,
      priority: data.priority,
      recommendedProductSlugs: data.recommendedProductSlugs,
    },
  });
}

export async function deleteMaintenanceTask(taskId: string) {
  await prisma.carMaintenanceTask.deleteMany({ where: { id: taskId } });
}

export async function deleteCar(carId: string) {
  await prisma.car.deleteMany({ where: { id: carId } });
}

export async function setCarActiveState(carId: string, isActive: boolean) {
  await prisma.car.update({
    where: { id: carId },
    data: { isActive },
  });
}

export async function answerQuestion(
  data: AnswerQuestionPayload,
  type: "product" | "car",
): Promise<{ question: AdminProductQuestion | AdminCarQuestion; targetSlug?: string | null }> {
  const status = data.markAnswered ? "ANSWERED" : "PENDING";
  const answeredAt = data.markAnswered ? new Date() : null;

  if (type === "product") {
    const question = await prisma.productQuestion.update({
      where: { id: data.questionId },
      data: { answer: data.answer, status, answeredAt },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            slug: true,
            brand: { select: { name: true } },
          },
        },
      },
    });

    return {
      question: {
        id: question.id,
        question: question.question,
        answer: question.answer,
        status: question.status as AdminProductQuestion["status"],
        authorName: question.authorName,
        createdAt: question.createdAt,
        answeredAt: question.answeredAt,
        product: question.product
          ? {
              id: question.product.id,
              name: question.product.name,
              slug: question.product.slug,
              brandName: question.product.brand.name,
            }
          : null,
      },
      targetSlug: question.product?.slug,
    };
  }

  const question = await prisma.carQuestion.update({
    where: { id: data.questionId },
    data: { answer: data.answer, status, answeredAt },
    include: {
      car: {
        select: {
          id: true,
          manufacturer: true,
          model: true,
          slug: true,
        },
      },
    },
  });

  return {
    question: {
      id: question.id,
      question: question.question,
      answer: question.answer,
      status: question.status as AdminCarQuestion["status"],
      authorName: question.authorName,
      createdAt: question.createdAt,
      answeredAt: question.answeredAt,
      car: question.car
        ? {
            id: question.car.id,
            manufacturer: question.car.manufacturer,
            model: question.car.model,
            slug: question.car.slug,
          }
        : null,
    },
    targetSlug: question.car?.slug,
  };
}

export async function archiveQuestion(questionId: string, type: "product" | "car") {
  if (type === "product") {
    const question = await prisma.productQuestion.update({
      where: { id: questionId },
      data: { status: "ARCHIVED" },
      include: { product: { select: { slug: true } } },
    });

    return { targetSlug: question.product?.slug };
  }

  const question = await prisma.carQuestion.update({
    where: { id: questionId },
    data: { status: "ARCHIVED" },
    include: { car: { select: { slug: true } } },
  });

  return { targetSlug: question.car?.slug };
}

export async function deleteQuestion(questionId: string, type: "product" | "car") {
  if (type === "product") {
    const question = await prisma.productQuestion.findUnique({
      where: { id: questionId },
      include: { product: { select: { slug: true } } },
    });
    await prisma.productQuestion.deleteMany({ where: { id: questionId } });
    return { targetSlug: question?.product.slug };
  }

  const question = await prisma.carQuestion.findUnique({
    where: { id: questionId },
    include: { car: { select: { slug: true } } },
  });
  await prisma.carQuestion.deleteMany({ where: { id: questionId } });
  return { targetSlug: question?.car.slug };
}

export async function updateUserRole(
  userId: string,
  role: "ADMIN" | "OPERATIONS_MANAGER" | "CONTENT_MANAGER" | "SUPPORT" | "CUSTOMER",
) {
  await prisma.user.update({
    where: { id: userId },
    data: { role },
  });
}

export async function deleteOrderPermanently(orderId: string, actorUserId?: string | null) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      select: { id: true, status: true, total: true },
    });

    if (!order) throw new Error("سفارش پیدا نشد.");

    await tx.smsLog.deleteMany({
      where: { dedupeKey: { contains: orderId } },
    });
    await tx.order.delete({ where: { id: orderId } });
    await tx.adminAuditLog.create({
      data: {
        actorUserId: actorUserId ?? null,
        targetType: "Order",
        targetId: orderId,
        action: "DELETE_PERMANENTLY",
        summary: "سفارش و سوابق وابسته آن به درخواست مدیر برای همیشه حذف شد.",
        metadata: {
          previousStatus: order.status,
          total: order.total.toString(),
        },
      },
    });

    return { mode: "deleted" as const };
  });
}

export async function deleteUserSafely(userId: string, sessionUserId?: string | null) {
  if (sessionUserId && sessionUserId === userId) {
    throw new Error("امکان حذف کاربر فعلی وجود ندارد.");
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { _count: { select: { orders: true } } },
  });

  if (!user) {
    throw new Error("کاربر پیدا نشد.");
  }

  if (user.role === "ADMIN") {
    const adminCount = await prisma.user.count({ where: { role: "ADMIN" } });
    if (adminCount <= 1) {
      throw new Error("امکان حذف آخرین مدیر وجود ندارد.");
    }
  }

  await prisma.$transaction([
    prisma.session.deleteMany({ where: { userId } }),
    prisma.account.deleteMany({ where: { userId } }),
    prisma.cartItem.deleteMany({ where: { cart: { userId } } }),
    prisma.cart.deleteMany({ where: { userId } }),
    prisma.userAddress.deleteMany({ where: { userId } }),
  ]);

  if (user._count.orders > 0) {
    await prisma.user.update({
      where: { id: userId },
      data: {
        name: "کاربر حذف‌شده",
        email: `deleted-${userId}@oilbar.local`,
        phone: null,
        password: null,
        image: null,
        role: "CUSTOMER",
      },
    });
    return { mode: "archived" as const };
  }

  await prisma.user.deleteMany({ where: { id: userId } });
  return { mode: "deleted" as const };
}

async function deletePaymentTransactionsIfTableExists() {
  await prisma.$executeRawUnsafe(`
    DO $$
    BEGIN
      IF to_regclass('public."PaymentTransaction"') IS NOT NULL THEN
        DELETE FROM "PaymentTransaction";
      END IF;
    END $$;
  `);
}

export async function resetDatabaseExceptAdmin(adminUserId: string) {
  const admin = await prisma.user.findUnique({
    where: { id: adminUserId },
    select: { id: true, role: true },
  });

  if (!admin || admin.role !== "ADMIN") {
    throw new Error("مدیر معتبر برای پاکسازی دیتابیس پیدا نشد.");
  }

  await deletePaymentTransactionsIfTableExists();

  await prisma.$transaction([
    prisma.adminAuditLog.deleteMany(),
    prisma.returnRequest.deleteMany(),
    prisma.shipment.deleteMany(),
    prisma.paymentEvent.deleteMany(),
    prisma.smsLog.deleteMany(),
    prisma.rateLimitHit.deleteMany(),
    prisma.otpRequest.deleteMany(),
    prisma.verificationToken.deleteMany(),
    prisma.engagementEvent.deleteMany(),
    prisma.orderStatusEvent.deleteMany(),
    prisma.wishlistItem.deleteMany(),
    prisma.recentlyViewedProduct.deleteMany(),

    prisma.productQuestion.deleteMany(),
    prisma.carQuestion.deleteMany(),
    prisma.productReview.deleteMany(),
    prisma.productCar.deleteMany(),
    prisma.carMaintenanceTask.deleteMany(),

    prisma.shippingQuoteOption.deleteMany(),
    prisma.shippingQuoteRequest.deleteMany(),
    prisma.cartItem.deleteMany(),
    prisma.cart.deleteMany(),
    prisma.orderItem.deleteMany(),
    prisma.order.deleteMany(),

    prisma.galleryImage.deleteMany(),
    prisma.marketingBanner.deleteMany(),
    prisma.blogPost.deleteMany(),
    prisma.coupon.deleteMany(),
    prisma.product.deleteMany(),
    prisma.car.deleteMany(),
    prisma.category.deleteMany(),
    prisma.brand.deleteMany(),

    prisma.shippingProviderLocationMap.deleteMany(),
    prisma.shippingLocation.deleteMany(),
    prisma.shippingSettings.deleteMany(),

    prisma.userAddress.deleteMany(),
    prisma.account.deleteMany({ where: { userId: { not: adminUserId } } }),
    prisma.session.deleteMany({ where: { userId: { not: adminUserId } } }),
    prisma.user.deleteMany({ where: { id: { not: adminUserId } } }),
  ]);

  await prisma.user.update({
    where: { id: adminUserId },
    data: { role: "ADMIN" },
  });
}

export async function saveMarketingBanner(data: {
  id?: string;
  title: string;
  subtitle?: string | null;
  ctaLabel?: string | null;
  ctaLink?: string | null;
  imageUrl?: string | null;
  position: string;
  isActive: boolean;
}) {
  const { id, ...payload } = data;
  if (id) {
    await prisma.marketingBanner.update({
      where: { id },
      data: payload,
    });
    return;
  }

  await prisma.marketingBanner.create({ data: payload });
}

export async function deleteMarketingBanner(id: string) {
  await prisma.marketingBanner.delete({ where: { id } });
}

export async function saveBlogCategory(data: {
  id?: string;
  title: string;
  slug: string;
  description?: string | null;
  sortOrder: number;
  isActive: boolean;
}) {
  const { id, ...payload } = data;
  if (id) {
    await prisma.blogCategory.update({
      where: { id },
      data: payload,
    });
    return;
  }

  await prisma.blogCategory.create({ data: payload });
}

export async function saveBlogPost(data: {
  id?: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage?: string | null;
  tags: string[];
  authorName: string;
  authorId?: string | null;
  readMinutes: number;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  seoTitle?: string | null;
  seoDescription?: string | null;
  faqItems: Array<{ question: string; answer: string }>;
  relatedProductSlugs: string[];
  isFeatured?: boolean;
  sortOrder: number;
  categoryId?: string | null;
  publishedAt: Date;
}) {
  const { id, faqItems, ...payload } = data;
  const sharedData = {
    ...payload,
    coverImage: payload.coverImage ?? null,
    seoTitle: payload.seoTitle ?? null,
    seoDescription: payload.seoDescription ?? null,
    isFeatured: payload.isFeatured ?? false,
    categoryId: payload.categoryId ?? null,
    authorId: payload.authorId ?? null,
    faqItems: faqItems.length ? faqItems : Prisma.JsonNull,
  } satisfies Prisma.BlogPostUncheckedCreateInput;

  if (id) {
    await prisma.blogPost.update({
      where: { id },
      data: sharedData,
    });
    return;
  }

  await prisma.blogPost.create({ data: sharedData });
}

export async function archiveBlogPost(id: string) {
  await prisma.blogPost.update({
    where: { id },
    data: { status: "ARCHIVED" },
  });
}

export async function saveManagedPage(data: {
  id?: string;
  pageKey: string;
  title?: string;
  description?: string;
  h1?: string;
  slug?: string;
  shareImageUrl?: string;
  shareImageAlt?: string;
  shareImageTitle?: string;
  canonicalUrl?: string;
  customSchemaJson?: string;
  noIndex: boolean;
  topContent?: string;
  bottomContent?: string;
  faqEnabled: boolean;
  videoEnabled: boolean;
  audioEnabled: boolean;
  contentUpdatedAt?: Date;
  faqItems: Array<{ question: string; answer: string; sortOrder: number; isVisible: boolean }>;
}) {
  const { id, faqItems, ...pageData } = data;
  const payload = {
    ...pageData,
    title: pageData.title ?? null,
    description: pageData.description ?? null,
    h1: pageData.h1 ?? null,
    slug: pageData.slug ?? null,
    shareImageUrl: pageData.shareImageUrl ?? null,
    shareImageAlt: pageData.shareImageAlt ?? null,
    shareImageTitle: pageData.shareImageTitle ?? null,
    canonicalUrl: pageData.canonicalUrl ?? null,
    customSchemaJson: pageData.customSchemaJson ?? null,
    topContent: pageData.topContent ?? null,
    bottomContent: pageData.bottomContent ?? null,
    contentUpdatedAt: pageData.contentUpdatedAt ?? new Date(),
  } satisfies Prisma.ManagedPageUncheckedCreateInput;

  const page = id
    ? await prisma.managedPage.update({ where: { id }, data: payload })
    : await prisma.managedPage.create({ data: payload });

  await prisma.$transaction([
    prisma.managedPageFaq.deleteMany({ where: { pageId: page.id } }),
    ...(faqItems.length ? [prisma.managedPageFaq.createMany({ data: faqItems.map((item) => ({ ...item, pageId: page.id })) })] : []),
  ]);
}

export async function deleteManagedPage(id: string) {
  await prisma.managedPage.delete({ where: { id } });
}

export async function saveManagedPageMedia(data: {
  id?: string;
  pageId: string;
  type: "VIDEO" | "AUDIO";
  sourceUrl?: string;
  fileUrl?: string;
  coverUrl?: string;
  coverAlt?: string;
  coverTitle?: string;
  title: string;
  description?: string;
  durationSeconds?: number;
  transcript?: string;
  sortOrder: number;
  isVisible: boolean;
}) {
  const { id, ...payload } = data;
  const normalized = {
    ...payload,
    sourceUrl: payload.sourceUrl ?? null,
    fileUrl: payload.fileUrl ?? null,
    coverUrl: payload.coverUrl ?? null,
    coverAlt: payload.coverAlt ?? null,
    coverTitle: payload.coverTitle ?? null,
    description: payload.description ?? null,
    durationSeconds: payload.durationSeconds ?? null,
    transcript: payload.transcript ?? null,
  } satisfies Prisma.ManagedPageMediaUncheckedCreateInput;
  if (id) {
    await prisma.managedPageMedia.update({ where: { id }, data: normalized });
    return;
  }
  await prisma.managedPageMedia.create({ data: normalized });
}

export async function deleteManagedPageMedia(id: string) {
  await prisma.managedPageMedia.delete({ where: { id } });
}

export async function saveCoupon(data: {
  id?: string;
  code: string;
  title: string;
  description?: string | null;
  discountType: "PERCENTAGE" | "FIXED";
  amount: number;
  minOrderAmount?: number | null;
  maxDiscountAmount?: number | null;
  usageLimit?: number | null;
  startsAt?: Date | null;
  endsAt?: Date | null;
  isActive: boolean;
}) {
  const { id, amount, minOrderAmount, maxDiscountAmount, ...payload } = data;
  const couponData = {
    ...payload,
    code: payload.code.toUpperCase(),
    amount: new Prisma.Decimal(amount),
    minOrderAmount: minOrderAmount != null ? new Prisma.Decimal(minOrderAmount) : null,
    maxDiscountAmount: maxDiscountAmount != null ? new Prisma.Decimal(maxDiscountAmount) : null,
  };

  if (id) {
    await prisma.coupon.update({
      where: { id },
      data: couponData,
    });
    return;
  }

  await prisma.coupon.create({ data: couponData });
}

export async function deleteCoupon(id: string) {
  await prisma.coupon.delete({ where: { id } });
}

export async function createReturnRequest(data: {
  orderId: string;
  userId: string;
  reason: string;
  details?: string | null;
}) {
  return prisma.returnRequest.create({
    data,
  });
}

export async function updateReturnRequest(data: {
  id: string;
  status: "REQUESTED" | "APPROVED" | "REJECTED" | "RECEIVED" | "REFUNDED";
  adminNotes?: string | null;
  refundAmount?: number | null;
}) {
  return prisma.returnRequest.update({
    where: { id: data.id },
    data: {
      status: data.status,
      adminNotes: data.adminNotes ?? null,
      refundAmount: data.refundAmount != null ? new Prisma.Decimal(data.refundAmount) : null,
      reviewedAt: ["APPROVED", "REJECTED", "RECEIVED", "REFUNDED"].includes(data.status) ? new Date() : null,
      refundedAt: data.status === "REFUNDED" ? new Date() : null,
    },
    include: {
      order: true,
      user: true,
    },
  });
}
