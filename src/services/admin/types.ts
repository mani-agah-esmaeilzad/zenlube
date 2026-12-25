export type AdminCategory = {
  id: string;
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
  productCount: number;
  createdAt: Date;
};

export type AdminBrand = {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  imageUrl?: string | null;
  website?: string | null;
  productCount: number;
  createdAt: Date;
};

export type AdminCar = {
  id: string;
  slug: string;
  manufacturer: string;
  model: string;
  isActive: boolean;
  generation?: string | null;
  imageUrl?: string | null;
  yearFrom?: number | null;
  yearTo?: number | null;
  engineCode?: string | null;
  engineType?: string | null;
  oilCapacityLit?: number | null;
  viscosity?: string | null;
  specification?: string | null;
  overviewDetails?: string | null;
  engineDetails?: string | null;
  gearboxDetails?: string | null;
  maintenanceInfo?: string | null;
  productMappingCount: number;
  createdAt: Date;
  updatedAt: Date;
};

export type AdminProductCarMapping = {
  car: {
    id: string;
    manufacturer: string;
    model: string;
    generation?: string | null;
    slug: string;
  };
};

export type AdminProduct = {
  id: string;
  name: string;
  slug: string;
  sku?: string | null;
  description?: string | null;
  price: number;
  stock: number;
  viscosity?: string | null;
  oilType?: string | null;
  imageUrl?: string | null;
  isFeatured: boolean;
  requiresShipping: boolean;
  shippingWeightGrams?: number | null;
  shippingDimensionsMode: "DEFAULT" | "CUSTOM";
  shippingLengthCm?: number | null;
  shippingWidthCm?: number | null;
  shippingHeightCm?: number | null;
  shippingRestrictedCarriers: string[];
  shippingIsLiquid: boolean;
  brand: {
    id: string;
    name: string;
    slug: string;
  };
  category: {
    id: string;
    name: string;
    slug: string;
  };
  carMappings: AdminProductCarMapping[];
  averageRating?: number | null;
  reviewCount?: number | null;
  createdAt: Date;
  updatedAt: Date;
};

export type AdminOrder = {
  id: string;
  fullName: string;
  email?: string | null;
  status: string;
  total: number;
  createdAt: Date;
};

export type AdminOrderItem = {
  id: string;
  name: string;
  quantity: number;
  price: number;
};

export type AdminOrderSmsFeedback = {
  status: "sent" | "failed" | "disabled" | "sending" | "uncertain" | "sandbox" | "absent" | "unknown";
  label: string;
  errorSummary?: string;
};

export type AdminOrderDetail = AdminOrder & {
  smsNotifications?: {
    status: AdminOrderSmsFeedback | null;
    tracking: AdminOrderSmsFeedback | null;
    merchant: AdminOrderSmsFeedback;
  };
  paymentMethod: string;
  paymentGateway?: string | null;
  paymentRefId?: string | null;
  paymentAuthority?: string | null;
  paidAt?: Date | null;
  shippingMethod?: string | null;
  shippingCost: number;
  shippingProviderKey?: string | null;
  shippingCarrierCode?: string | null;
  shippingCarrierLabel?: string | null;
  shippingServiceCode?: string | null;
  shippingServiceLabel?: string | null;
  shippingBaseCost?: number | null;
  shippingAdjustmentAmount: number;
  shippingCurrency: string;
  shippingPackageWeightGrams?: number | null;
  shippingPackageLengthCm?: number | null;
  shippingPackageWidthCm?: number | null;
  shippingPackageHeightCm?: number | null;
  shippingQuotedAt?: Date | null;
  shippingQuoteExpiresAt?: Date | null;
  shippingExternalStatus?: string | null;
  shippingTrackingUrl?: string | null;
  shippingTrackingCode?: string | null;
  phone: string;
  city: string;
  province: string;
  address1: string;
  address2?: string | null;
  postalCode: string;
  notes?: string | null;
  items: AdminOrderItem[];
  paymentEvents: Array<{
    id: string;
    gateway: string;
    authority?: string | null;
    status: string;
    createdAt: Date;
  }>;
  shipment?: {
    id: string;
    status: string;
    externalStatus?: string | null;
    externalShipmentId?: string | null;
    trackingCode?: string | null;
    submittedAt?: Date | null;
    attemptCount: number;
    lastErrorMessage?: string | null;
  } | null;
};

export type AdminUser = {
  id: string;
  name?: string | null;
  email?: string | null;
  role: "ADMIN" | "OPERATIONS_MANAGER" | "CONTENT_MANAGER" | "SUPPORT" | "CUSTOMER";
  ordersCount: number;
  createdAt: Date;
};

export type AdminMaintenanceTask = {
  id: string;
  carId: string;
  title: string;
  description?: string | null;
  intervalKm?: number | null;
  intervalMonths?: number | null;
  priority: number;
  recommendedProductSlugs: string[];
  car: {
    id: string;
    manufacturer: string;
    model: string;
    generation?: string | null;
    slug: string;
  } | null;
  updatedAt: Date;
};

export type AdminQuestion = {
  id: string;
  question: string;
  answer?: string | null;
  status: "PENDING" | "ANSWERED" | "ARCHIVED";
  authorName: string;
  authorId?: string | null;
  createdAt: Date;
  answeredAt?: Date | null;
};

export type AdminProductQuestion = AdminQuestion & {
  product: {
    id: string;
    name: string;
    slug: string;
    brandName: string;
  } | null;
};

export type AdminCarQuestion = AdminQuestion & {
  car: {
    id: string;
    manufacturer: string;
    model: string;
    slug: string;
  } | null;
};

export type EngagementGroup = {
  entityType: string;
  entityId: string;
  eventType: string;
  count: number;
};

export type OverviewTabData = {
  categories: AdminCategory[];
  brands: AdminBrand[];
  cars: AdminCar[];
  products: AdminProduct[];
  users: AdminUser[];
  recentOrders: AdminOrder[];
  totalRevenue: number;
  revenueLast30: number;
  ordersByStatus: Record<string, number>;
  ordersLast30: number;
  totalReviews: number;
  maintenanceTasks: AdminMaintenanceTask[];
  productQuestions: AdminProductQuestion[];
  carQuestions: AdminCarQuestion[];
  engagementGroups: EngagementGroup[];
};

export type ProductsTabFilters = {
  search?: string;
  brandId?: string;
  categoryId?: string;
  stockStatus: "all" | "low" | "out" | "in";
};

export type Pagination = {
  page: number;
  perPage: number;
  total: number;
  totalPages: number;
};

export type ProductsTabData = {
  categories: AdminCategory[];
  brands: AdminBrand[];
  cars: AdminCar[];
  products: AdminProduct[];
  filters: ProductsTabFilters;
  pagination: Pagination;
  lowStock: {
    count: number;
    threshold: number;
    preview: Array<Pick<AdminProduct, "id" | "name" | "stock" | "slug">>;
  };
};

export type OrdersTabFilters = {
  status: "all" | "PENDING" | "PAID" | "PREPARING" | "SHIPPED" | "DELIVERED" | "CANCELLED";
  query?: string | null;
  shipping: "all" | "POST" | "TIPAX" | "UNSHIPPED" | "SHIPPED" | "TRACKING";
  page: number;
  perPage: number;
};

export type OrdersTabData = {
  orders: AdminOrderDetail[];
  filters: OrdersTabFilters;
  pagination: Pagination;
  statusCounts: Record<string, number>;
  revenueLast30: number;
};

export type CartActivityFilter =
  | "all"
  | "checkout_active"
  | "checkout_abandoned"
  | "cart_active"
  | "cart_abandoned";

export type AdminCartItem = {
  id: string;
  productId: string;
  name: string;
  slug: string;
  imageUrl?: string | null;
  brandName: string;
  quantity: number;
  stock: number;
  unitPrice: number;
  lineTotal: number;
  updatedAt: Date;
};

export type AdminCartSnapshot = {
  id: string;
  user: {
    id: string;
    name?: string | null;
    email: string;
    phone?: string | null;
  };
  status: "CHECKOUT_ACTIVE" | "CHECKOUT_ABANDONED" | "CART_ACTIVE" | "CART_ABANDONED";
  itemCount: number;
  quantity: number;
  total: number;
  createdAt: Date;
  lastActivityAt: Date;
  checkoutStartedAt?: Date | null;
  smsReminderEligible: boolean;
  items: AdminCartItem[];
  latestOrder?: {
    id: string;
    status: string;
    createdAt: Date;
  } | null;
};

export type CartsTabData = {
  carts: AdminCartSnapshot[];
  filters: {
    query?: string | null;
    status: CartActivityFilter;
    page: number;
    perPage: number;
  };
  pagination: Pagination;
  metrics: {
    total: number;
    checkoutActive: number;
    checkoutAbandoned: number;
    cartActive: number;
    cartAbandoned: number;
  };
};

export type AdminFeedbackOrder = {
  id: string;
  fullName: string;
  phone: string;
  email?: string | null;
  status: string;
  total: number;
  createdAt: Date;
  items: Array<{ name: string; quantity: number }>;
  feedback?: {
    id: string;
    status: "PENDING" | "SENT" | "SUBMITTED";
    overallRating?: number | null;
    productQualityRating?: number | null;
    deliveryRating?: number | null;
    recommend?: boolean | null;
    comment?: string | null;
    sendCount: number;
    sentAt?: Date | null;
    expiresAt: Date;
    submittedAt?: Date | null;
  } | null;
};

export type FeedbackTabData = {
  orders: AdminFeedbackOrder[];
  filters: {
    query?: string | null;
    status: "all" | "not_sent" | "sent" | "submitted";
    page: number;
    perPage: number;
  };
  pagination: Pagination;
  metrics: {
    eligible: number;
    sent: number;
    submitted: number;
    averageRating: number | null;
  };
};

export type CarsTabData = {
  cars: AdminCar[];
  maintenanceTasks: AdminMaintenanceTask[];
  products: AdminProduct[];
};

export type MaintenanceTabData = {
  cars: AdminCar[];
  maintenanceTasks: AdminMaintenanceTask[];
  products: AdminProduct[];
};

export type QuestionsTabData = {
  productQuestions: AdminProductQuestion[];
  carQuestions: AdminCarQuestion[];
};

export type BrandsTabData = {
  brands: AdminBrand[];
  totalReviews: number;
};

export type CategoriesTabData = {
  categories: AdminCategory[];
};

export type UsersTabData = {
  users: AdminUser[];
};

export type ReportsTabData = {
  engagementGroups: EngagementGroup[];
  maintenanceTasks: AdminMaintenanceTask[];
  productQuestions: AdminProductQuestion[];
  carQuestions: AdminCarQuestion[];
  products: AdminProduct[];
  cars: AdminCar[];
  averageOrderValue: number;
  paidOrdersCount: number;
  wishlistItemsCount: number;
  recentViewsCount: number;
  couponCount: number;
  couponRedemptions: number;
  auditLogs: Array<{
    id: string;
    actorName: string;
    actorEmail?: string | null;
    targetType: string;
    targetId: string;
    action: string;
    summary: string;
    createdAt: Date;
  }>;
  returnRequests: Array<{
    id: string;
    orderId: string;
    userName: string;
    reason: string;
    status: string;
    requestedAt: Date;
    refundAmount?: number | null;
  }>;
};

export type AdminMarketingBanner = {
  id: string;
  title: string;
  subtitle?: string | null;
  ctaLabel?: string | null;
  ctaLink?: string | null;
  imageUrl?: string | null;
  position: string;
  isActive: boolean;
  updatedAt: Date;
};

export type AdminBlogPost = {
  id: string;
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
  isFeatured: boolean;
  sortOrder: number;
  categoryId?: string | null;
  category?: {
    id: string;
    title: string;
    slug: string;
  } | null;
  publishedAt: Date;
  updatedAt: Date;
};

export type AdminBlogCategory = {
  id: string;
  title: string;
  slug: string;
  description?: string | null;
  sortOrder: number;
  isActive: boolean;
  postCount: number;
  updatedAt: Date;
};

export type AdminContentProductOption = {
  id: string;
  name: string;
  slug: string;
  brandName: string;
};

export type AdminGalleryImage = {
  id: string;
  title: string;
  description?: string | null;
  imageUrl: string;
  link?: string | null;
  orderIndex: number;
  isActive: boolean;
  updatedAt: Date;
};

export type ContentTabData = {
  banners: AdminMarketingBanner[];
  posts: AdminBlogPost[];
  authors: Array<{ id: string; fullName: string; isActive: boolean }>;
  blogCategories: AdminBlogCategory[];
  contentProductOptions: AdminContentProductOption[];
  galleryImages: AdminGalleryImage[];
  coupons: Array<{
    id: string;
    code: string;
    title: string;
    discountType: string;
    amount: number;
    minOrderAmount?: number | null;
    usageLimit?: number | null;
    usedCount: number;
    isActive: boolean;
    endsAt?: Date | null;
  }>;
  smsLogs: Array<{
    id: string;
    phone: string;
    eventType: string;
    templateName?: string | null;
    status: string;
    provider?: string | null;
    errorMessage?: string | null;
    createdAt: Date;
  }>;
};

export type AdminManagedPageFaq = {
  id: string;
  question: string;
  answer: string;
  sortOrder: number;
  isVisible: boolean;
};

export type AdminManagedPageMedia = {
  id: string;
  type: "VIDEO" | "AUDIO";
  sourceUrl?: string | null;
  fileUrl?: string | null;
  coverUrl?: string | null;
  coverAlt?: string | null;
  coverTitle?: string | null;
  title: string;
  description?: string | null;
  durationSeconds?: number | null;
  transcript?: string | null;
  sortOrder: number;
  isVisible: boolean;
};

export type AdminManagedPage = {
  id: string;
  pageKey: string;
  title?: string | null;
  description?: string | null;
  h1?: string | null;
  slug?: string | null;
  shareImageUrl?: string | null;
  shareImageAlt?: string | null;
  shareImageTitle?: string | null;
  canonicalUrl?: string | null;
  customSchemaJson?: string | null;
  noIndex: boolean;
  topContent?: string | null;
  bottomContent?: string | null;
  faqEnabled: boolean;
  videoEnabled: boolean;
  audioEnabled: boolean;
  contentUpdatedAt: Date;
  updatedAt: Date;
  faqs: AdminManagedPageFaq[];
  media: AdminManagedPageMedia[];
};

export type PagesTabData = {
  pages: AdminManagedPage[];
};

export type SeoTabData = {
  settings: Array<{ key: string; value: string; group: string; updatedAt: Date }>;
  settingVersions: Array<{ id: string; settingKey: string; value: string; createdAt: Date }>;
  redirects: Array<{ id: string; sourcePath: string; destinationPath: string; statusCode: number; isActive: boolean; description?: string | null; hitCount: number; lastAccessedAt: Date | null; updatedAt: Date }>;
  schemaConfigs: Array<{ id: string; pageType: string; isEnabled: boolean; settings: unknown; requiredFieldsHint?: string | null; updatedAt: Date }>;
  schemaOverrides: Array<{ id: string; pageKey: string; pageType: string; inherit: boolean; isEnabled?: boolean | null; settings: unknown; customJson?: string | null; updatedAt: Date }>;
  trackingIntegrations: Array<{ id: string; name: string; description?: string | null; type: string; trackingId?: string | null; code?: string | null; location: string; pageTarget: string; consentRequired: boolean; consentCategory: string; isActive: boolean; updatedAt: Date }>;
  sitemapStats: { included: number; excluded: number; reasons: Record<string, number>; previewUrls: string[]; health: { hasHomepage: boolean; hasProducts: boolean; hasCategories: boolean; hasValidUrls: boolean }; lastRegeneratedAt?: string | null };
};

export type AuthorsTabData = { authors: Array<{ id: string; fullName: string; slug: string; profilePhoto?: string | null; photoAlt?: string | null; photoTitle?: string | null; shortBio?: string | null; biography?: string | null; jobTitle?: string | null; expertise: string[]; socialLinks?: unknown; website?: string | null; seoTitle?: string | null; metaDescription?: string | null; noIndex: boolean; isActive: boolean; articleCount: number; updatedAt: Date }> };
export type HomepageTabData = { blocks: Array<{ id: string; type: string; title?: string | null; description?: string | null; imageUrl?: string | null; imageAlt?: string | null; imageTitle?: string | null; settings: unknown; buttonLabel?: string | null; buttonHref?: string | null; selectionMode: string; displayLimit: number; sortOrder: number; isActive: boolean; desktopVisible: boolean; mobileVisible: boolean; status: string; updatedAt: Date }>; revisions: Array<{ id: string; blockId: string; createdAt: Date }> };

export type AdminPromotionKind = "SALE" | "OCTANE" | "RACING_FUEL";

export type AdminSpecialOffer = {
  id: string;
  productId: string;
  kind: AdminPromotionKind;
  label?: string | null;
  specialPrice?: number | null;
  startsAt?: Date | null;
  endsAt?: Date | null;
  sortOrder: number;
  isActive: boolean;
  updatedAt: Date;
  product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    stock: number;
    imageUrl?: string | null;
    brandName: string;
  };
};

export type SpecialOffersTabData = {
  offers: AdminSpecialOffer[];
  products: Array<{
    id: string;
    name: string;
    slug: string;
    price: number;
    stock: number;
    imageUrl?: string | null;
    brandName: string;
    categoryName: string;
    hasPromotion: boolean;
    torobReady: boolean;
  }>;
  readiness: {
    total: number;
    priced: number;
    inStock: number;
    withImage: number;
    torobReady: number;
    missingPrice: number;
    outOfStock: number;
    missingImage: number;
  };
};

export type AdminShippingLocation = {
  code: string;
  name: string;
  parentCode?: string | null;
};

export type ShippingTabData = {
  settings: {
    enabled: boolean;
    providerKey: string;
    providerStoreId: string;
    providerProductTypeCode: string;
    originProvinceCode: string;
    originCityCode: string;
    originAddress: string;
    originPostalCode: string;
    senderName: string;
    senderMobile: string;
    enabledCarriers: string[];
    basePackagingWeightGrams: number;
    extraPackagingWeightPerAdditionalItemGrams: number;
    minimumPackageWeightGrams: number;
    defaultLengthCm: number;
    defaultWidthCm: number;
    defaultHeightCm: number;
    freeShippingEnabled: boolean;
    freeShippingThresholdRials: number | null;
    adjustmentFixedRials: number;
    adjustmentPercent: number;
    manualFallbackEnabled: boolean;
    manualFallbackLabel: string;
    manualFallbackCostRials: number | null;
    quoteTtlSeconds: number;
    providerTimeoutMs: number;
  };
  environment: {
    providerMode: "amadast" | "mock" | "disabled";
    clientCodeConfigured: boolean;
    providerIdentityConfigured: boolean;
    ready: boolean;
    isProductionMock: boolean;
  };
  rollout: {
    mode: "legacy" | "dynamic";
    setupReady: boolean;
    enabled: boolean;
    blockers: Array<{ code: string; message: string }>;
  };
  capabilities: {
    quotes: boolean;
    locationSync: boolean;
    createShipment: boolean;
    trackingLookup: boolean;
    cancelShipment: boolean;
    label: boolean;
  } | null;
  provinces: AdminShippingLocation[];
  cities: AdminShippingLocation[];
  stats: {
    physicalProducts: number;
    missingWeightProducts: number;
    mappedProvinces: number;
    mappedCities: number;
    originMapped: boolean;
    lastLocationSyncAt: string | null;
  };
};
