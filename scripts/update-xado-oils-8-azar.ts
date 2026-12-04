import { Prisma, PrismaClient } from "../src/generated/prisma";

/**
 * Synchronises the XADO products listed in the imported price sheet dated
 * 1405/09/08. Values in the sheet are consumer prices in million toman;
 * Oilbar stores prices as rial, so every value below is already converted.
 *
 * The operation is deliberately idempotent and only changes the products in
 * this list. Run without --apply for a read-only preview.
 */
type ProductDefinition = {
  slug: string;
  sku: string;
  name: string;
  categorySlug: "engine-oil" | "gear-oil" | "brake-oil" | "accessories";
  priceRial: number;
  stock: number;
  imageUrl: string;
  description: string;
  viscosity?: string;
  oilType?: string;
  approvals?: string;
  packagingSizeLit: number;
  shippingWeightGrams: number;
  technicalSpecs: Record<string, string>;
  tags: string[];
};

const sourceDate = "لیست قیمت مصرف‌کننده زادو، ۸ آذر ۱۴۰۵";
const sourceUrl = "https://www.xado.com/blackeditionoils";
const originCountry = "اوکراین";

const engineDescription = (name: string, volume: string, stockNote: string) =>
  `${name} روغن موتور تمام‌سنتتیک زادو با فناوری AMC و Revitalizant برای پاکیزگی موتور، کاهش اصطکاک و پایداری روانکاری در دمای بالا است. این محصول در بسته ${volume} عرضه می‌شود و ${stockNote} پیش از خرید، گرانروی و سطح کیفی درج‌شده را با دفترچه خودرو تطبیق دهید.`;

const definitions: ProductDefinition[] = [
  {
    slug: "xado-black-edition-5w40-sp-c3-1l",
    sku: "XAD-BE-5W40-1L",
    name: "روغن موتور زادو Black Edition 5W-40 SP C3 حجم ۱ لیتر",
    categorySlug: "engine-oil",
    priceRial: 61_000_000,
    stock: 1,
    imageUrl: "/products/xado/black-edition-5w40-1l.jpg",
    description: engineDescription("Black Edition 5W-40 SP C3", "۱ لیتر", "طبق موجودی فعلی فروشگاه در دسترس است."),
    viscosity: "5W-40",
    oilType: "تمام‌سنتتیک با AMC",
    approvals: "API SP/SN/CF؛ ACEA C3؛ GM dexos2؛ BMW LL-04؛ MB 229.31؛ VW 502.00/505.00/505.01؛ Renault RN0700/RN0710؛ Porsche A40",
    packagingSizeLit: 1,
    shippingWeightGrams: 1_050,
    technicalSpecs: {
      "نام لاتین": "XADO Black Edition Oil with AMC 5W-40 SP C3 Full Synthetic",
      "کد محصول": "XA 22174-1",
      "حجم": "۱ لیتر",
      "نوع پایه": "تمام‌سنتتیک، غنی‌شده با AMC/Revitalizant",
      "قیمت مرجع": "۶.۱ میلیون تومان، قیمت مصرف‌کننده در ۸ آذر ۱۴۰۵",
      "منبع مشخصات": sourceUrl,
    },
    tags: ["زادو", "XADO", "Black Edition", "5W-40", "SP", "C3", "روغن موتور"],
  },
  {
    slug: "xado-black-edition-5w40-sp-c3-4l",
    sku: "XAD-BE-5W40-4L",
    name: "روغن موتور زادو Black Edition 5W-40 SP C3 حجم ۴ لیتر",
    categorySlug: "engine-oil",
    priceRial: 238_000_000,
    stock: 1,
    imageUrl: "/products/xado/black-edition-5w40-4l.jpg",
    description: engineDescription("Black Edition 5W-40 SP C3", "۴ لیتر", "طبق موجودی فعلی فروشگاه در دسترس است."),
    viscosity: "5W-40",
    oilType: "تمام‌سنتتیک با AMC",
    approvals: "API SP/SN/CF؛ ACEA C3؛ GM dexos2؛ BMW LL-04؛ MB 229.31؛ VW 502.00/505.00/505.01؛ Renault RN0700/RN0710؛ Porsche A40",
    packagingSizeLit: 4,
    shippingWeightGrams: 3_900,
    technicalSpecs: {
      "نام لاتین": "XADO Black Edition Oil with AMC 5W-40 SP C3 Full Synthetic",
      "کد محصول": "XA 22274-1",
      "حجم": "۴ لیتر",
      "نوع پایه": "تمام‌سنتتیک، غنی‌شده با AMC/Revitalizant",
      "قیمت مرجع": "۲۳.۸ میلیون تومان، قیمت مصرف‌کننده در ۸ آذر ۱۴۰۵",
      "منبع مشخصات": sourceUrl,
    },
    tags: ["زادو", "XADO", "Black Edition", "5W-40", "SP", "C3", "روغن موتور"],
  },
  {
    slug: "xado-black-edition-5w30-sp-c2-c3-1l",
    sku: "XAD-BE-5W30-1L",
    name: "روغن موتور زادو Black Edition 5W-30 SP C2/C3 حجم ۱ لیتر",
    categorySlug: "engine-oil",
    priceRial: 64_000_000,
    stock: 0,
    imageUrl: "/products/xado/black-edition-5w30-1l.jpg",
    description: engineDescription("Black Edition 5W-30 SP C2/C3", "۱ لیتر", "در حال حاضر ناموجود است."),
    viscosity: "5W-30",
    oilType: "تمام‌سنتتیک با AMC",
    approvals: "API SP/SN Plus/SN/CF؛ ACEA C2/C3؛ GM dexos2؛ BMW LL-04؛ MB 229.31/229.51؛ VW 504.00/507.00",
    packagingSizeLit: 1,
    shippingWeightGrams: 1_050,
    technicalSpecs: {
      "نام لاتین": "XADO Black Edition Oil with AMC 5W-30 SP C23 Full Synthetic",
      "کد محصول": "XA 22173-1",
      "حجم": "۱ لیتر",
      "نوع پایه": "تمام‌سنتتیک، غنی‌شده با AMC/Revitalizant",
      "قیمت مرجع": "۶.۴ میلیون تومان، قیمت مصرف‌کننده در ۸ آذر ۱۴۰۵",
      "منبع مشخصات": sourceUrl,
    },
    tags: ["زادو", "XADO", "Black Edition", "5W-30", "SP", "C2", "C3", "روغن موتور"],
  },
  {
    slug: "xado-black-edition-5w30-sp-c2-c3-4l",
    sku: "XAD-BE-5W30-4L",
    name: "روغن موتور زادو Black Edition 5W-30 SP C2/C3 حجم ۴ لیتر",
    categorySlug: "engine-oil",
    priceRial: 248_000_000,
    stock: 1,
    imageUrl: "/products/xado/black-edition-5w30-4l.webp",
    description: engineDescription("Black Edition 5W-30 SP C2/C3", "۴ لیتر", "تنها بسته ۴ لیتری 5W-30 طبق درخواست شما موجود است."),
    viscosity: "5W-30",
    oilType: "تمام‌سنتتیک با AMC",
    approvals: "API SP/SN Plus/SN/CF؛ ACEA C2/C3؛ GM dexos2؛ BMW LL-04؛ MB 229.31/229.51؛ VW 504.00/507.00",
    packagingSizeLit: 4,
    shippingWeightGrams: 3_900,
    technicalSpecs: {
      "نام لاتین": "XADO Black Edition Oil with AMC 5W-30 SP C23 Full Synthetic",
      "کد محصول": "XA 22273-1",
      "حجم": "۴ لیتر",
      "نوع پایه": "تمام‌سنتتیک، غنی‌شده با AMC/Revitalizant",
      "قیمت مرجع": "۲۴.۸ میلیون تومان، قیمت مصرف‌کننده در ۸ آذر ۱۴۰۵",
      "منبع مشخصات": sourceUrl,
    },
    tags: ["زادو", "XADO", "Black Edition", "5W-30", "SP", "C2", "C3", "روغن موتور"],
  },
  {
    slug: "xado-black-edition-0w20-sp-1l",
    sku: "XAD-BE-0W20-1L",
    name: "روغن موتور زادو Black Edition 0W-20 SP حجم ۱ لیتر",
    categorySlug: "engine-oil",
    priceRial: 59_500_000,
    stock: 0,
    imageUrl: "/products/xado/black-edition-0w20-1l.jpg",
    description: engineDescription("Black Edition 0W-20 SP", "۱ لیتر", "در حال حاضر ناموجود است."),
    viscosity: "0W-20",
    oilType: "تمام‌سنتتیک با AMC",
    approvals: "API SP/SP RC؛ ILSAC GF-6A؛ GM dexos1 Gen2؛ Chrysler MS 6395؛ Ford WSS-M2C-947-A/B1",
    packagingSizeLit: 1,
    shippingWeightGrams: 1_050,
    technicalSpecs: {
      "نام لاتین": "XADO Black Edition Oil with AMC 0W-20 SP Full Synthetic",
      "کد محصول": "XA 25194",
      "حجم": "۱ لیتر",
      "نوع پایه": "تمام‌سنتتیک، غنی‌شده با AMC/Revitalizant",
      "قیمت مرجع": "۵.۹۵ میلیون تومان، قیمت مصرف‌کننده در ۸ آذر ۱۴۰۵",
      "منبع مشخصات": sourceUrl,
    },
    tags: ["زادو", "XADO", "Black Edition", "0W-20", "SP", "روغن موتور"],
  },
  {
    slug: "xado-black-edition-0w20-sp-4l",
    sku: "XAD-BE-0W20-4L",
    name: "روغن موتور زادو Black Edition 0W-20 SP حجم ۴ لیتر",
    categorySlug: "engine-oil",
    priceRial: 236_000_000,
    stock: 0,
    imageUrl: "/products/xado/black-edition-0w20-4l.jpg",
    description: engineDescription("Black Edition 0W-20 SP", "۴ لیتر", "در حال حاضر ناموجود است."),
    viscosity: "0W-20",
    oilType: "تمام‌سنتتیک با AMC",
    approvals: "API SP/SP RC؛ ILSAC GF-6A؛ GM dexos1 Gen2؛ Chrysler MS 6395؛ Ford WSS-M2C-947-A/B1",
    packagingSizeLit: 4,
    shippingWeightGrams: 3_900,
    technicalSpecs: {
      "نام لاتین": "XADO Black Edition Oil with AMC 0W-20 SP Full Synthetic",
      "کد محصول": "XA 25294",
      "حجم": "۴ لیتر",
      "نوع پایه": "تمام‌سنتتیک، غنی‌شده با AMC/Revitalizant",
      "قیمت مرجع": "۲۳.۶ میلیون تومان، قیمت مصرف‌کننده در ۸ آذر ۱۴۰۵",
      "منبع مشخصات": sourceUrl,
    },
    tags: ["زادو", "XADO", "Black Edition", "0W-20", "SP", "روغن موتور"],
  },
  {
    slug: "xado-atomic-oil-75w90-1l",
    sku: "XAD-AT-7590",
    name: "روغن گیربکس زادو Red Boost 75W-90 GL 3/4/5 حجم ۱ لیتر",
    categorySlug: "gear-oil",
    priceRial: 69_500_000,
    stock: 0,
    imageUrl: "/products/xado/atomic-75w90-1l.jpg",
    description: "روغن گیربکس XADO Red Boost 75W-90 برای گیربکس دستی و دیفرانسیل طراحی شده و در برابر فشار و بار بالا از چرخ‌دنده‌ها محافظت می‌کند. فقط در صورت تطابق دقیق استاندارد با دفترچه خودرو استفاده شود.",
    viscosity: "75W-90",
    oilType: "روغن دنده تمام‌سنتتیک",
    approvals: "API GL-3/GL-4/GL-5",
    packagingSizeLit: 1,
    shippingWeightGrams: 1_050,
    technicalSpecs: { "نام لاتین": "XADO Red Boost Transmission Oil 75W-90 GL 3/4/5", "کد محصول": "XA 26118", "حجم": "۱ لیتر", "قیمت مرجع": "۶.۹۵ میلیون تومان، قیمت مصرف‌کننده در ۸ آذر ۱۴۰۵", "منبع مشخصات": "https://xado.com" },
    tags: ["زادو", "XADO", "Red Boost", "75W-90", "GL-3", "GL-4", "GL-5", "روغن گیربکس"],
  },
  {
    slug: "xado-atomic-atf-cvt-1l",
    sku: "XAD-ATF-CVT-1L",
    name: "روغن گیربکس زادو Atomic CVT حجم ۱ لیتر",
    categorySlug: "gear-oil",
    priceRial: 69_500_000,
    stock: 0,
    imageUrl: "/products/xado/atf-cvt-1l.jpg",
    description: "روغن گیربکس XADO Atomic CVT برای گیربکس‌های پیوسته طراحی شده است و باید فقط با کد و مشخصات سازنده گیربکس تطبیق داده شود.",
    oilType: "روغن گیربکس CVT",
    approvals: "CVT؛ تطبیق کد دقیق OEM الزامی است",
    packagingSizeLit: 1,
    shippingWeightGrams: 1_050,
    technicalSpecs: { "نام لاتین": "XADO Atomic Transmission CVT Oil", "کد محصول": "XA 23171", "حجم": "۱ لیتر", "قیمت مرجع": "۶.۹۵ میلیون تومان، قیمت مصرف‌کننده در ۸ آذر ۱۴۰۵", "منبع مشخصات": "https://xado.com" },
    tags: ["زادو", "XADO", "Atomic", "CVT", "روغن گیربکس"],
  },
  {
    slug: "xado-atomic-atf-vi-plus-1l",
    sku: "XAD-ATF-VI-PLUS-1L",
    name: "روغن گیربکس زادو Red Boost ATF VI+ حجم ۱ لیتر",
    categorySlug: "gear-oil",
    priceRial: 68_500_000,
    stock: 0,
    imageUrl: "/products/xado/atf-vi-plus-1l.jpg",
    description: "روغن گیربکس XADO Red Boost ATF VI+ برای سامانه‌های اتوماتیک دارای الزام Dexron VI یا کد معادل ساخته شده است. پیش از مصرف، تطبیق دقیق دفترچه خودرو الزامی است.",
    oilType: "روغن گیربکس اتوماتیک",
    approvals: "GM Dexron VI؛ ATF VI+",
    packagingSizeLit: 1,
    shippingWeightGrams: 1_050,
    technicalSpecs: { "نام لاتین": "XADO Red Boost Transmission Oil ATF VI+", "کد محصول": "XA 26136", "حجم": "۱ لیتر", "قیمت مرجع": "۶.۸۵ میلیون تومان، قیمت مصرف‌کننده در ۸ آذر ۱۴۰۵", "منبع مشخصات": "https://xado.com" },
    tags: ["زادو", "XADO", "Red Boost", "ATF VI+", "Dexron VI", "روغن گیربکس"],
  },
  {
    slug: "xado-brake-fluid-dot4-1l",
    sku: "XAD-BF-DOT4-1L",
    name: "روغن ترمز زادو DOT-4 حجم ۱ لیتر",
    categorySlug: "brake-oil",
    priceRial: 50_000_000,
    stock: 0,
    imageUrl: "/products/xado/dot4-1l.jpg",
    description: "روغن ترمز سنتتیک XADO DOT-4 برای سامانه‌های ترمز هیدرولیک دارای الزام DOT 4 مناسب است. ظرف در برابر رطوبت و آلودگی محافظت شود و مشخصات دفترچه خودرو ملاک نهایی باشد.",
    oilType: "روغن ترمز سنتتیک",
    approvals: "DOT 4؛ FMVSS 116؛ ISO 4925 Class 4؛ SAE J1703/J1704",
    packagingSizeLit: 1,
    shippingWeightGrams: 1_050,
    technicalSpecs: { "نام لاتین": "XADO DOT-4 Synthetic Brake Fluid", "کد محصول": "XA 53203", "حجم": "۱ لیتر", "قیمت مرجع": "۵ میلیون تومان، قیمت مصرف‌کننده در ۸ آذر ۱۴۰۵", "منبع مشخصات": "https://xado.com" },
    tags: ["زادو", "XADO", "DOT-4", "روغن ترمز"],
  },
  {
    slug: "xado-green-coolant-2l",
    sku: "XAD-COOL-GREEN-2L",
    name: "مایع خنک‌کننده زادو Green 11 آماده مصرف حجم ۲ لیتر",
    categorySlug: "accessories",
    priceRial: 43_000_000,
    stock: 0,
    imageUrl: "/products/xado/green-coolant-2l.jpg",
    description: "مایع خنک‌کننده سبز XADO Green 11 آماده مصرف برای محافظت مدار خنک‌کاری در برابر یخ‌زدگی، خوردگی و رسوب طراحی شده است. رنگ یا برند به‌تنهایی معیار اختلاط نیست و دفترچه خودرو باید بررسی شود.",
    oilType: "مایع خنک‌کننده آماده مصرف",
    approvals: "G11؛ ASTM D3306؛ SAE J1034؛ VW TL 774-C",
    packagingSizeLit: 2,
    shippingWeightGrams: 2_200,
    technicalSpecs: { "نام لاتین": "XADO Green 11 Antifreeze Ready to Use", "کد محصول": "XA 53206_1", "حجم": "۲ لیتر", "دمای محافظت": "تا حدود ۴۰- درجه سانتی‌گراد", "قیمت مرجع": "۴.۳ میلیون تومان، قیمت مصرف‌کننده در ۸ آذر ۱۴۰۵", "منبع مشخصات": "https://xado.lt/products/278" },
    tags: ["زادو", "XADO", "Green 11", "G11", "ضدیخ", "مایع خنک‌کننده"],
  },
  {
    slug: "xado-red12-coolant-1l",
    sku: "XAD-RED12-1L",
    name: "ضدیخ و مایع خنک‌کننده زادو Red 12+ حجم ۱ لیتر",
    categorySlug: "accessories",
    priceRial: 42_500_000,
    stock: 0,
    imageUrl: "/products/xado/red12-coolant-1l.jpg",
    description: "ضدیخ غلیظ زادو Red 12+ برای مدار خنک‌کاری خودروهای مدرن طراحی شده است و با افزودنی‌های ضدخوردگی و Revitalizant از قطعات سیستم خنک‌کننده محافظت می‌کند. نسبت رقیق‌سازی باید طبق برچسب محصول رعایت شود.",
    oilType: "ضدیخ غلیظ",
    approvals: "Red 12+؛ پایه اتیلن‌گلیکول؛ مناسب مدارهای دارای الزام G12+",
    packagingSizeLit: 1,
    shippingWeightGrams: 1_100,
    technicalSpecs: { "نام لاتین": "XADO Red 12+ Antifreeze Superconcentrate", "کد محصول": "XA50001", "حجم": "۱ لیتر", "نسبت ترکیب": "طبق دستور سازنده و دفترچه خودرو", "قیمت مرجع": "۴.۲۵ میلیون تومان، قیمت مصرف‌کننده در ۸ آذر ۱۴۰۵", "منبع مشخصات": "https://xado.com" },
    tags: ["زادو", "XADO", "Red 12+", "G12+", "ضدیخ", "مایع خنک‌کننده"],
  },
];

const prisma = new PrismaClient();

async function main() {
  const apply = process.argv.includes("--apply");
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) throw new Error("DATABASE_URL is required.");
  const dbHost = new URL(dbUrl).hostname;
  if (!["127.0.0.1", "localhost"].includes(dbHost)) {
    throw new Error(`Refusing to run against non-local database host: ${dbHost}`);
  }

  const [brand, categories] = await Promise.all([
    prisma.brand.findUnique({ where: { slug: "xado" }, select: { id: true } }),
    prisma.category.findMany({ where: { slug: { in: [...new Set(definitions.map((p) => p.categorySlug))] } }, select: { id: true, slug: true } }),
  ]);
  if (!brand) throw new Error("XADO brand is missing.");
  const categoryBySlug = new Map(categories.map((category) => [category.slug, category.id]));
  for (const product of definitions) if (!categoryBySlug.has(product.categorySlug)) throw new Error(`Missing category: ${product.categorySlug}`);

  const existing = await prisma.product.findMany({ where: { slug: { in: definitions.map((p) => p.slug) } }, select: { id: true, slug: true, price: true, stock: true } });
  const existingBySlug = new Map(existing.map((product) => [product.slug, product]));
  console.log(`Mode: ${apply ? "APPLY" : "DRY RUN"} | ${sourceDate} | ${definitions.length} products`);
  for (const product of definitions) {
    const old = existingBySlug.get(product.slug);
    console.log(`${old ? "UPDATE" : "CREATE"}\t${product.slug}\t${old?.price.toFixed(0) ?? "-"} -> ${product.priceRial}\triyal\tstock ${old?.stock ?? "-"} -> ${product.stock}`);
  }
  if (!apply) return;

  await prisma.$transaction(async (tx) => {
    for (const product of definitions) {
      const data: Prisma.ProductUncheckedCreateInput = {
        name: product.name,
        slug: product.slug,
        sku: product.sku,
        description: product.description,
        price: new Prisma.Decimal(product.priceRial),
        stock: product.stock,
        viscosity: product.viscosity,
        oilType: product.oilType,
        imageUrl: product.imageUrl,
        originCountry,
        approvals: product.approvals,
        packagingSizeLit: new Prisma.Decimal(product.packagingSizeLit),
        technicalSpecs: product.technicalSpecs,
        tags: product.tags,
        categoryId: categoryBySlug.get(product.categorySlug)!,
        brandId: brand.id,
        shippingWeightGrams: product.shippingWeightGrams,
        shippingIsLiquid: true,
        requiresShipping: true,
      };
      await tx.product.upsert({
        where: { slug: product.slug },
        update: data,
        create: data,
      });
    }
  });
  console.log(`Applied ${definitions.length} XADO products.`);
}

main().catch((error) => {
  console.error("XADO 8 Azar update failed:", error);
  process.exitCode = 1;
}).finally(async () => prisma.$disconnect());
