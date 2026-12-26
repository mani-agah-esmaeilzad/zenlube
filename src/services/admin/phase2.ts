import prisma from "@/lib/prisma";

export async function getPhase2TabData(input: { query?: string | null; page?: number } = {}) {
  const query = input.query?.trim() || "";
  const page = Math.max(1, input.page ?? 1);
  const perPage = 30;
  const reviewWhere = query ? { OR: [{ customerName: { contains: query, mode: "insensitive" as const } }, { comment: { contains: query, mode: "insensitive" as const } }, { product: { name: { contains: query, mode: "insensitive" as const } } }] } : {};
  const questionWhere = query ? { OR: [{ authorName: { contains: query, mode: "insensitive" as const } }, { question: { contains: query, mode: "insensitive" as const } }, { product: { name: { contains: query, mode: "insensitive" as const } } }] } : {};
  const [products, definitions, reviews, questions, policies, media, rules, variants, categories, brands, cars, posts, compatibilities, filterConfigs, filterLandings, groups, comparisonFields, comparisonConfig, reviewTotal, questionTotal] = await Promise.all([
    prisma.product.findMany({ orderBy: { updatedAt: "desc" }, take: 120, select: { id: true, name: true, slug: true, price: true, stock: true, sku: true, packagingSizeLit: true, imageUrl: true } }),
    prisma.productAttributeDefinition.findMany({ orderBy: [{ displayOrder: "asc" }, { name: "asc" }], include: { options: true, _count: { select: { values: true } } } }),
    prisma.productReview.findMany({ where: reviewWhere, orderBy: { createdAt: "desc" }, skip: (page - 1) * perPage, take: perPage, include: { product: { select: { name: true, slug: true } } } }),
    prisma.productQuestion.findMany({ where: questionWhere, orderBy: { createdAt: "desc" }, skip: (page - 1) * perPage, take: perPage, include: { product: { select: { name: true, slug: true } } } }),
    prisma.storePolicy.findMany({ orderBy: [{ scope: "asc" }, { updatedAt: "desc" }], take: 80 }),
    prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" }, take: 80 }),
    prisma.productRecommendationRule.findMany({ orderBy: [{ priority: "desc" }, { createdAt: "desc" }] }),
    prisma.productVariant.findMany({ orderBy: [{ productId: "asc" }, { displayOrder: "asc" }], take: 120, include: { product: { select: { name: true, slug: true } } } }),
    prisma.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, slug: true, parentId: true, guideTable: true, relatedArticleIds: true } }),
    prisma.brand.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, slug: true } }),
    prisma.car.findMany({ orderBy: [{ manufacturer: "asc" }, { model: "asc" }], take: 200, select: { id: true, manufacturer: true, model: true, slug: true, trim: true, engineCode: true, yearFrom: true, yearTo: true, isActive: true, isVerified: true } }),
    prisma.blogPost.findMany({ orderBy: { updatedAt: "desc" }, take: 80, select: { id: true, title: true, slug: true, authorBoxEnabled: true } }),
    prisma.productCar.findMany({ orderBy: { createdAt: "desc" }, take: 120, include: { product: { select: { name: true, slug: true } }, car: { select: { manufacturer: true, model: true, slug: true } } } }),
    prisma.productFilterConfig.findMany({ orderBy: [{ sortOrder: "asc" }, { title: "asc" }], take: 120, include: { category: { select: { name: true, slug: true } } } }),
    prisma.productFilterLanding.findMany({ orderBy: { updatedAt: "desc" }, take: 80, include: { category: { select: { name: true, slug: true } } } }),
    prisma.productGroup.findMany({ orderBy: { updatedAt: "desc" }, take: 80, include: { mainProduct: { select: { name: true, slug: true } }, members: { include: { product: { select: { name: true, slug: true } } } }, history: { orderBy: { createdAt: "desc" }, take: 5 } } }),
    prisma.vehicleComparisonField.findMany({ orderBy: { displayOrder: "asc" } }),
    prisma.vehicleComparisonConfig.findUnique({ where: { id: "default" } }),
    prisma.productReview.count({ where: reviewWhere }),
    prisma.productQuestion.count({ where: questionWhere }),
  ]);
  return { products, definitions, reviews, questions, policies, media, rules, variants, categories, brands, cars, posts, compatibilities, filterConfigs, filterLandings, groups, comparisonFields, comparisonConfig, reviewPageInfo: { page, perPage, total: reviewTotal }, questionPageInfo: { page, perPage, total: questionTotal } };
}

export async function getProductRecommendationData(productId: string) {
  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: {
      recommendationSources: { where: { isActive: true }, orderBy: { sortOrder: "asc" }, include: { target: { include: { brand: true, category: true } } } },
      carMappings: { include: { car: true } },
    },
  });
  if (!product) return { product: null, automatic: [], manual: [] };
  const automatic = await prisma.product.findMany({
    where: {
      id: { not: product.id }, stock: { gt: 0 }, price: { gt: 0 }, categoryId: product.categoryId,
      ...(product.viscosity ? { viscosity: product.viscosity } : {}),
    },
    include: { brand: true, category: true },
    orderBy: [{ isFeatured: "desc" }, { reviewCount: "desc" }, { updatedAt: "desc" }], take: 12,
  });
  return { product, automatic, manual: product.recommendationSources.map((row) => ({ ...row.target, reason: row.reason })) };
}

export async function getApplicableStorePolicies(input: { categoryId?: string; productId?: string }) {
  const rows = await prisma.storePolicy.findMany({
    where: { isVisible: true, OR: [{ scope: "GLOBAL" }, ...(input.categoryId ? [{ scope: "CATEGORY" as const, categoryId: input.categoryId }] : []), ...(input.productId ? [{ scope: "PRODUCT" as const, productId: input.productId }] : [])] },
    orderBy: { updatedAt: "desc" },
  });
  return rows;
}
