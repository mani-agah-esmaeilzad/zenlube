import { Prisma } from "@/generated/prisma";
import { LOCAL_IMAGE_PLACEHOLDERS, safeImageSrc } from "@/lib/local-assets";
import prisma from "@/lib/prisma";
import { adminCatalogProductWhere } from "@/lib/storefront-visibility";
import {
  mapBrand,
  mapCar,
  mapCategory,
  mapCarQuestion,
  mapEngagementGroup,
  mapMaintenanceTask,
  mapOrder,
  mapProduct,
  mapProductQuestion,
  mapUser,
} from "./mappers";
import type {
  OverviewTabData,
  ProductsTabData,
  CarsTabData,
  MaintenanceTabData,
  QuestionsTabData,
  BrandsTabData,
  CategoriesTabData,
  UsersTabData,
  ReportsTabData,
  ContentTabData,
  PagesTabData,
  SeoTabData,
  AuthorsTabData,
  HomepageTabData,
  SpecialOffersTabData,
} from "./types";
import { buildSitemapData } from "@/lib/sitemap-data";

const LOW_STOCK_THRESHOLD = 10;

const overviewSelect = {
  categories: prisma.category.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { products: true } },
    },
  }),
  brands: prisma.brand.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: { select: { products: true } },
    },
  }),
  cars: prisma.car.findMany({
    orderBy: [
      { manufacturer: "asc" },
      { model: "asc" },
    ],
    include: {
      _count: { select: { productMappings: true } },
    },
  }),
  products: prisma.product.findMany({
    where: adminCatalogProductWhere(),
    orderBy: { updatedAt: "desc" },
    include: {
      brand: true,
      category: true,
      carMappings: {
        include: { car: true },
      },
    },
  }),
  users: prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { orders: true } },
    },
  }),
  recentOrders: prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    take: 6,
    include: {
      user: { select: { email: true } },
    },
  }),
  revenueAggregate: prisma.order.aggregate({
    _sum: { total: true },
  }),
  ordersByStatus: prisma.order.groupBy({
    by: ["status"],
    _count: { status: true },
  }),
  totalReviews: prisma.productReview.count(),
  maintenanceTasks: prisma.carMaintenanceTask.findMany({
    include: {
      car: {
        select: {
          id: true,
          manufacturer: true,
          model: true,
          generation: true,
          slug: true,
        },
      },
    },
    orderBy: [
      { priority: "asc" },
      { updatedAt: "desc" },
    ],
  }),
  productQuestions: prisma.productQuestion.findMany({
    orderBy: { createdAt: "desc" },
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
  }),
  carQuestions: prisma.carQuestion.findMany({
    orderBy: { createdAt: "desc" },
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
  }),
  engagementGroups: prisma.engagementEvent.groupBy({
    by: ["entityType", "entityId", "eventType"],
    _count: { _all: true },
    orderBy: { _count: { entityId: "desc" } },
    take: 30,
  }),
} as const;

export async function getOverviewTabData(): Promise<OverviewTabData> {
  const now = new Date();
  const thirtyDaysAgo = new Date(now);
  thirtyDaysAgo.setDate(now.getDate() - 30);

  const [
    categories,
    brands,
    cars,
    products,
    users,
    recentOrders,
    revenueAggregate,
    ordersByStatus,
    totalReviews,
    ordersLast30,
    revenueLast30Aggregate,
    maintenanceTasks,
    productQuestions,
    carQuestions,
    engagementGroups,
  ] = await Promise.all([
    overviewSelect.categories,
    overviewSelect.brands,
    overviewSelect.cars,
    overviewSelect.products,
    overviewSelect.users,
    overviewSelect.recentOrders,
    overviewSelect.revenueAggregate,
    overviewSelect.ordersByStatus,
    overviewSelect.totalReviews,
    prisma.order.count({
      where: { createdAt: { gte: thirtyDaysAgo } },
    }),
    prisma.order.aggregate({
      _sum: { total: true },
      where: { createdAt: { gte: thirtyDaysAgo } },
    }),
    overviewSelect.maintenanceTasks,
    overviewSelect.productQuestions,
    overviewSelect.carQuestions,
    overviewSelect.engagementGroups,
  ]);

  const totalRevenue = (revenueAggregate._sum.total ?? new Prisma.Decimal(0)).toNumber();
  const revenueLast30 = (revenueLast30Aggregate._sum.total ?? new Prisma.Decimal(0)).toNumber();
  const statusCounts = ordersByStatus.reduce<Record<string, number>>((acc, item) => {
    acc[item.status] = item._count.status;
    return acc;
  }, {});

  return {
    categories: categories.map(mapCategory),
    brands: brands.map(mapBrand),
    cars: cars.map(mapCar),
    products: products.map(mapProduct),
    users: users.map(mapUser),
    recentOrders: recentOrders.map(mapOrder),
    totalRevenue,
    revenueLast30,
    ordersByStatus: statusCounts,
    ordersLast30,
    totalReviews,
    maintenanceTasks: maintenanceTasks.map(mapMaintenanceTask),
    productQuestions: productQuestions.map(mapProductQuestion),
    carQuestions: carQuestions.map(mapCarQuestion),
    engagementGroups: engagementGroups.map(mapEngagementGroup),
  };
}

type ProductTabOptions = {
  page?: number;
  perPage?: number;
  search?: string | null;
  brandId?: string | null;
  categoryId?: string | null;
  stockStatus?: string | null;
};

export async function getProductsTabData(options: ProductTabOptions = {}): Promise<ProductsTabData> {
  const requestedPage = Math.max(1, options.page ? Number(options.page) : 1);
  const perPage = Math.min(Math.max(10, Number(options.perPage) || 20), 50);
  const search = options.search?.trim() || undefined;
  const brandId = options.brandId?.trim() || undefined;
  const categoryId = options.categoryId?.trim() || undefined;

  const stockStatus = options.stockStatus === "low" || options.stockStatus === "out" || options.stockStatus === "in"
    ? options.stockStatus
    : "all";

  const where: Prisma.ProductWhereInput = adminCatalogProductWhere();

  if (search) {
    where.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { sku: { contains: search, mode: "insensitive" } },
    ];
  }

  if (brandId) {
    where.brandId = brandId;
  }

  if (categoryId) {
    where.categoryId = categoryId;
  }

  if (stockStatus === "low") {
    where.stock = { gt: 0, lt: LOW_STOCK_THRESHOLD };
  } else if (stockStatus === "out") {
    where.stock = { lte: 0 };
  } else if (stockStatus === "in") {
    where.stock = { gte: LOW_STOCK_THRESHOLD };
  }

  const [categories, brands, cars, total, lowStockCount, lowStockPreview] = await Promise.all([
    overviewSelect.categories,
    overviewSelect.brands,
    overviewSelect.cars,
    prisma.product.count({ where }),
    prisma.product.count({ where: adminCatalogProductWhere({ stock: { lt: LOW_STOCK_THRESHOLD } }) }),
    prisma.product.findMany({
      where: adminCatalogProductWhere({ stock: { lt: LOW_STOCK_THRESHOLD } }),
      orderBy: { stock: "asc" },
      take: 10,
      select: {
        id: true,
        name: true,
        slug: true,
        stock: true,
      },
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const currentPage = Math.min(requestedPage, totalPages);

  const products = await prisma.product.findMany({
    where,
    orderBy: { updatedAt: "desc" },
    skip: (currentPage - 1) * perPage,
    take: perPage,
    include: {
      brand: true,
      category: true,
      carMappings: {
        include: { car: true },
      },
    },
  });

  return {
    categories: categories.map(mapCategory),
    brands: brands.map(mapBrand),
    cars: cars.map(mapCar),
    products: products.map(mapProduct),
    filters: {
      search,
      brandId,
      categoryId,
      stockStatus,
    },
    pagination: {
      page: currentPage,
      perPage,
      total,
      totalPages,
    },
    lowStock: {
      count: lowStockCount,
      threshold: LOW_STOCK_THRESHOLD,
      preview: lowStockPreview,
    },
  };
}

export async function getCarsTabData(): Promise<CarsTabData> {
  const [cars, maintenanceTasks, products] = await Promise.all([
    overviewSelect.cars,
    overviewSelect.maintenanceTasks,
    overviewSelect.products,
  ]);

  return {
    cars: cars.map(mapCar),
    maintenanceTasks: maintenanceTasks.map(mapMaintenanceTask),
    products: products.map(mapProduct),
  };
}

export async function getMaintenanceTabData(): Promise<MaintenanceTabData> {
  return getCarsTabData();
}

export async function getQuestionsTabData(): Promise<QuestionsTabData> {
  const [productQuestions, carQuestions] = await Promise.all([
    overviewSelect.productQuestions,
    overviewSelect.carQuestions,
  ]);

  return {
    productQuestions: productQuestions.map(mapProductQuestion),
    carQuestions: carQuestions.map(mapCarQuestion),
  };
}

export async function getBrandsTabData(): Promise<BrandsTabData> {
  const [brands, totalReviews] = await Promise.all([
    overviewSelect.brands,
    overviewSelect.totalReviews,
  ]);

  return {
    brands: brands.map(mapBrand),
    totalReviews,
  };
}

export async function getCategoriesTabData(): Promise<CategoriesTabData> {
  const categories = await overviewSelect.categories;
  return { categories: categories.map(mapCategory) };
}

export async function getUsersTabData(): Promise<UsersTabData> {
  const users = await overviewSelect.users;
  return { users: users.map(mapUser) };
}

export async function getReportsTabData(): Promise<ReportsTabData> {
  const [
    engagementGroups,
    maintenanceTasks,
    productQuestions,
    carQuestions,
    products,
    cars,
    paidOrdersAggregate,
    wishlistItemsCount,
    recentViewsCount,
    couponAggregate,
    auditLogs,
    returnRequests,
  ] = await Promise.all([
    overviewSelect.engagementGroups,
    overviewSelect.maintenanceTasks,
    overviewSelect.productQuestions,
    overviewSelect.carQuestions,
    overviewSelect.products,
    overviewSelect.cars,
    prisma.order.aggregate({
      where: { status: { in: ["PAID", "PREPARING", "SHIPPED", "DELIVERED"] } },
      _count: { _all: true },
      _sum: { total: true },
    }),
    prisma.wishlistItem.count(),
    prisma.recentlyViewedProduct.count(),
    prisma.coupon.aggregate({
      _count: { _all: true },
      _sum: { usedCount: true },
    }),
    prisma.adminAuditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 12,
      include: {
        actorUser: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    }),
    prisma.returnRequest.findMany({
      orderBy: { requestedAt: "desc" },
      take: 12,
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    }),
  ]);

  const paidOrdersCount = paidOrdersAggregate._count._all;
  const averageOrderValue = paidOrdersCount
    ? Number((paidOrdersAggregate._sum.total ?? new Prisma.Decimal(0)).toNumber()) / paidOrdersCount
    : 0;

  return {
    engagementGroups: engagementGroups.map(mapEngagementGroup),
    maintenanceTasks: maintenanceTasks.map(mapMaintenanceTask),
    productQuestions: productQuestions.map(mapProductQuestion),
    carQuestions: carQuestions.map(mapCarQuestion),
    products: products.map(mapProduct),
    cars: cars.map(mapCar),
    averageOrderValue,
    paidOrdersCount,
    wishlistItemsCount,
    recentViewsCount,
    couponCount: couponAggregate._count._all,
    couponRedemptions: couponAggregate._sum.usedCount ?? 0,
    auditLogs: auditLogs.map((log) => ({
      id: log.id,
      actorName: log.actorUser?.name ?? "سیستم",
      actorEmail: log.actorUser?.email,
      targetType: log.targetType,
      targetId: log.targetId,
      action: log.action,
      summary: log.summary,
      createdAt: log.createdAt,
    })),
    returnRequests: returnRequests.map((item) => ({
      id: item.id,
      orderId: item.orderId,
      userName: item.user.name ?? item.user.email ?? "کاربر",
      reason: item.reason,
      status: item.status,
      requestedAt: item.requestedAt,
      refundAmount: item.refundAmount ? item.refundAmount.toNumber() : null,
    })),
  };
}

export async function getContentTabData(): Promise<ContentTabData> {
  const [banners, posts, blogCategories, contentProductOptions, galleryImages, coupons, smsLogs, authors] = await Promise.all([
    prisma.marketingBanner.findMany({ orderBy: [{ position: "asc" }, { updatedAt: "desc" }] }),
    prisma.blogPost.findMany({
      orderBy: [{ status: "asc" }, { publishedAt: "desc" }],
      include: { category: true },
    }),
    prisma.blogCategory.findMany({
      orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
      include: { _count: { select: { posts: true } } },
    }),
    prisma.product.findMany({
      where: adminCatalogProductWhere(),
      select: {
        id: true,
        name: true,
        slug: true,
        brand: { select: { name: true } },
      },
      orderBy: [{ brand: { name: "asc" } }, { name: "asc" }],
    }),
    prisma.galleryImage.findMany({ orderBy: [{ orderIndex: "asc" }, { updatedAt: "desc" }] }),
    prisma.coupon.findMany({ orderBy: [{ isActive: "desc" }, { createdAt: "desc" }] }),
    prisma.smsLog.findMany({ orderBy: { createdAt: "desc" }, take: 12 }),
    prisma.author.findMany({ where: { isActive: true }, select: { id: true, fullName: true, isActive: true }, orderBy: { fullName: "asc" } }),
  ]);

  return {
    banners: banners.map((banner) => ({
      id: banner.id,
      title: banner.title,
      subtitle: banner.subtitle,
      ctaLabel: banner.ctaLabel,
      ctaLink: banner.ctaLink,
      imageUrl: safeImageSrc(banner.imageUrl, LOCAL_IMAGE_PLACEHOLDERS.banner),
      position: banner.position,
      isActive: banner.isActive,
      updatedAt: banner.updatedAt,
    })),
    posts: posts.map((post) => ({
      id: post.id,
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      content: post.content,
      coverImage: post.coverImage,
      tags: post.tags,
      authorName: post.authorName,
      authorId: post.authorId,
      readMinutes: post.readMinutes,
      status: post.status,
      seoTitle: post.seoTitle,
      seoDescription: post.seoDescription,
      faqItems: normalizeBlogFaqItems(post.faqItems),
      relatedProductSlugs: post.relatedProductSlugs,
      isFeatured: post.isFeatured,
      sortOrder: post.sortOrder,
      categoryId: post.categoryId,
      category: post.category ? {
        id: post.category.id,
        title: post.category.title,
        slug: post.category.slug,
      } : null,
      publishedAt: post.publishedAt,
      updatedAt: post.updatedAt,
    })),
    authors,
    blogCategories: blogCategories.map((category) => ({
      id: category.id,
      title: category.title,
      slug: category.slug,
      description: category.description,
      sortOrder: category.sortOrder,
      isActive: category.isActive,
      postCount: category._count.posts,
      updatedAt: category.updatedAt,
    })),
    contentProductOptions: contentProductOptions.map((product) => ({
      id: product.id,
      name: product.name,
      slug: product.slug,
      brandName: product.brand.name,
    })),
    galleryImages: galleryImages.map((image) => ({
      id: image.id,
      title: image.title,
      description: image.description,
      imageUrl: safeImageSrc(image.imageUrl, LOCAL_IMAGE_PLACEHOLDERS.gallery) ?? LOCAL_IMAGE_PLACEHOLDERS.gallery,
      link: image.link,
      orderIndex: image.orderIndex,
      isActive: image.isActive,
      updatedAt: image.updatedAt,
    })),
    coupons: coupons.map((coupon) => ({
      id: coupon.id,
      code: coupon.code,
      title: coupon.title,
      discountType: coupon.discountType,
      amount: coupon.amount.toNumber(),
      minOrderAmount: coupon.minOrderAmount?.toNumber() ?? null,
      usageLimit: coupon.usageLimit,
      usedCount: coupon.usedCount,
      isActive: coupon.isActive,
      endsAt: coupon.endsAt,
    })),
    smsLogs: smsLogs.map((log) => ({
      id: log.id,
      phone: log.phone,
      eventType: log.eventType,
      templateName: log.templateName,
      status: log.status,
      provider: log.provider,
      errorMessage: log.errorMessage,
      createdAt: log.createdAt,
    })),
  };
}

export async function getPagesTabData(): Promise<PagesTabData> {
  const pages = await prisma.managedPage.findMany({
    orderBy: [{ pageKey: "asc" }],
    include: {
      faqs: { orderBy: [{ sortOrder: "asc" }, { updatedAt: "desc" }] },
      media: { orderBy: [{ type: "asc" }, { sortOrder: "asc" }, { updatedAt: "desc" }] },
    },
  });

  return {
    pages: pages.map((page) => ({
      id: page.id,
      pageKey: page.pageKey,
      title: page.title,
      description: page.description,
      h1: page.h1,
      slug: page.slug,
      shareImageUrl: page.shareImageUrl,
      shareImageAlt: page.shareImageAlt,
      shareImageTitle: page.shareImageTitle,
      canonicalUrl: page.canonicalUrl,
      customSchemaJson: page.customSchemaJson,
      noIndex: page.noIndex,
      topContent: page.topContent,
      bottomContent: page.bottomContent,
      faqEnabled: page.faqEnabled,
      videoEnabled: page.videoEnabled,
      audioEnabled: page.audioEnabled,
      contentUpdatedAt: page.contentUpdatedAt,
      updatedAt: page.updatedAt,
      faqs: page.faqs.map((faq) => ({
        id: faq.id,
        question: faq.question,
        answer: faq.answer,
        sortOrder: faq.sortOrder,
        isVisible: faq.isVisible,
      })),
      media: page.media.map((media) => ({
        id: media.id,
        type: media.type,
        sourceUrl: media.sourceUrl,
        fileUrl: media.fileUrl,
        coverUrl: media.coverUrl,
        coverAlt: media.coverAlt,
        coverTitle: media.coverTitle,
        title: media.title,
        description: media.description,
        durationSeconds: media.durationSeconds,
        transcript: media.transcript,
        sortOrder: media.sortOrder,
        isVisible: media.isVisible,
      })),
    })),
  };
}

export async function getSeoTabData(): Promise<SeoTabData> {
  const [settings, redirects, settingVersions, schemaConfigs, schemaOverrides, trackingIntegrations, sitemapResult] = await Promise.all([
    prisma.siteSetting.findMany({ where: { group: { in: ["seo", "store", "tracking"] } }, orderBy: [{ group: "asc" }, { key: "asc" }] }),
    prisma.seoRedirect.findMany({ orderBy: { updatedAt: "desc" }, take: 500 }),
    prisma.siteSettingVersion.findMany({ orderBy: { createdAt: "desc" }, take: 80 }),
    prisma.seoSchemaConfig.findMany({ orderBy: { pageType: "asc" } }),
    prisma.seoPageOverride.findMany({ orderBy: { updatedAt: "desc" }, take: 200 }),
    prisma.trackingIntegration.findMany({ orderBy: { updatedAt: "desc" } }),
    buildSitemapData(),
  ]);
  const regenerated = settings.find((item) => item.key === "seo.sitemap.regeneratedAt")?.value || null;
  return {
    settings: settings.map((item) => ({ key: item.key, value: item.value, group: item.group, updatedAt: item.updatedAt })),
    settingVersions: settingVersions.map((item) => ({ id: item.id, settingKey: item.settingKey, value: item.value, createdAt: item.createdAt })),
    redirects: redirects.map((item) => ({ id: item.id, sourcePath: item.sourcePath, destinationPath: item.destinationPath, statusCode: item.statusCode, isActive: item.isActive, description: item.description, hitCount: item.hitCount, lastAccessedAt: item.lastAccessedAt, updatedAt: item.updatedAt })),
    schemaConfigs: schemaConfigs.map((item) => ({ id: item.id, pageType: item.pageType, isEnabled: item.isEnabled, settings: item.settings, requiredFieldsHint: item.requiredFieldsHint, updatedAt: item.updatedAt })),
    schemaOverrides: schemaOverrides.map((item) => ({ id: item.id, pageKey: item.pageKey, pageType: item.pageType, inherit: item.inherit, isEnabled: item.isEnabled, settings: item.settings, customJson: item.customJson, updatedAt: item.updatedAt })),
    trackingIntegrations: trackingIntegrations.map((item) => ({ id: item.id, name: item.name, description: item.description, type: item.type, trackingId: item.trackingId, code: item.code, location: item.location, pageTarget: item.pageTarget, consentRequired: item.consentRequired, consentCategory: item.consentCategory, isActive: item.isActive, updatedAt: item.updatedAt })),
    sitemapStats: {
      ...sitemapResult.stats,
      previewUrls: sitemapResult.entries.slice(0, 50).map((entry) => entry.url),
      health: {
        hasHomepage: sitemapResult.entries.some((entry) => entry.url === "https://www.oilbar.ir"),
        hasProducts: sitemapResult.entries.some((entry) => entry.url === "https://www.oilbar.ir/products"),
        hasCategories: sitemapResult.entries.some((entry) => entry.url === "https://www.oilbar.ir/categories"),
        hasValidUrls: sitemapResult.entries.every((entry) => /^https:\/\/www\.oilbar\.ir\//.test(entry.url) || entry.url === "https://www.oilbar.ir"),
      },
      lastRegeneratedAt: regenerated,
    },
  };
}

export async function getAuthorsTabData(): Promise<AuthorsTabData> {
  const authors = await prisma.author.findMany({ include: { _count: { select: { posts: true } } }, orderBy: { updatedAt: "desc" } });
  return { authors: authors.map((author) => ({ ...author, articleCount: author._count.posts })) };
}

export async function getHomepageTabData(): Promise<HomepageTabData> {
  const [blocks, revisions] = await Promise.all([
    prisma.homepageBlock.findMany({ orderBy: [{ sortOrder: "asc" }, { updatedAt: "desc" }] }),
    prisma.homepageBlockRevision.findMany({ orderBy: { createdAt: "desc" }, take: 200 }),
  ]);
  return { blocks, revisions: revisions.map((revision) => ({ id: revision.id, blockId: revision.blockId, createdAt: revision.createdAt })) };
}

export async function getNotFoundTabData() {
  const setting = await prisma.siteSetting.findUnique({ where: { key: "error.404.config" } });
  return setting?.value ?? '{"title":"صفحه موردنظر پیدا نشد","description":"آدرس صفحه تغییر کرده است.","buttonLabel":"بازگشت به فروشگاه","buttonHref":"/products","showSearch":true,"showCategories":true,"showProducts":true}';
}

function normalizeBlogFaqItems(value: unknown): Array<{ question: string; answer: string }> {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const candidate = item as { question?: unknown; answer?: unknown };
      if (typeof candidate.question !== "string" || typeof candidate.answer !== "string") return null;
      return { question: candidate.question, answer: candidate.answer };
    })
    .filter((item): item is { question: string; answer: string } => Boolean(item));
}

export async function getSpecialOffersTabData(): Promise<SpecialOffersTabData> {
  const [products, offers] = await Promise.all([
    prisma.product.findMany({
      where: adminCatalogProductWhere(),
      select: {
        id: true,
        name: true,
        slug: true,
        price: true,
        stock: true,
        imageUrl: true,
        brand: { select: { name: true } },
        category: { select: { name: true } },
        promotion: { select: { id: true } },
      },
      orderBy: [{ brand: { name: "asc" } }, { name: "asc" }],
    }),
    prisma.productPromotion.findMany({
      include: {
        product: {
          select: {
            id: true,
            name: true,
            slug: true,
            price: true,
            stock: true,
            imageUrl: true,
            brand: { select: { name: true } },
          },
        },
      },
      orderBy: [{ sortOrder: "asc" }, { updatedAt: "desc" }],
    }),
  ]);

  const productRows = products.map((product) => {
    const price = Number(product.price);
    const torobReady = price > 0 && product.stock > 0 && Boolean(product.imageUrl);
    return {
      id: product.id,
      name: product.name,
      slug: product.slug,
      price,
      stock: product.stock,
      imageUrl: safeImageSrc(product.imageUrl, LOCAL_IMAGE_PLACEHOLDERS.product),
      brandName: product.brand.name,
      categoryName: product.category.name,
      hasPromotion: Boolean(product.promotion),
      torobReady,
    };
  });

  return {
    products: productRows,
    offers: offers.map((offer) => ({
      id: offer.id,
      productId: offer.productId,
      kind: offer.kind,
      label: offer.label,
      specialPrice: offer.specialPrice != null ? Number(offer.specialPrice) : null,
      startsAt: offer.startsAt,
      endsAt: offer.endsAt,
      sortOrder: offer.sortOrder,
      isActive: offer.isActive,
      updatedAt: offer.updatedAt,
      product: {
        id: offer.product.id,
        name: offer.product.name,
        slug: offer.product.slug,
        price: Number(offer.product.price),
        stock: offer.product.stock,
        imageUrl: safeImageSrc(offer.product.imageUrl, LOCAL_IMAGE_PLACEHOLDERS.product),
        brandName: offer.product.brand.name,
      },
    })),
    readiness: {
      total: productRows.length,
      priced: productRows.filter((product) => product.price > 0).length,
      inStock: productRows.filter((product) => product.stock > 0).length,
      withImage: productRows.filter((product) => Boolean(product.imageUrl)).length,
      torobReady: productRows.filter((product) => product.torobReady).length,
      missingPrice: productRows.filter((product) => product.price <= 0).length,
      outOfStock: productRows.filter((product) => product.stock <= 0).length,
      missingImage: productRows.filter((product) => !product.imageUrl).length,
    },
  };
}
