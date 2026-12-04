import { PrismaClient } from "../src/generated/prisma";
import { verifiedCars, type VerifiedCarSeed } from "../prisma/vehicle-data/verified-cars";

const prisma = new PrismaClient();

const MVM_SLUGS = [
  "mvm-110",
  "mvm-315hatchback",
  "mvm-315sedan",
  "mvm-530",
  "mvm-550",
  "mvm-arrizo5ev",
  "mvm-x22",
  "mvm-x33",
  "mvm-x33s",
  "mvm-x55",
  "mvm-x55pro",
  "mvm-x77",
] as const;

type CatalogProduct = {
  id: string;
  slug: string;
  name: string;
  viscosity: string | null;
  approvals: string | null;
  category: { slug: string; name: string };
};

const combustionViscosityFallbacks = ["5W-30", "5W-40", "10W-40"];

function normalize(value: string | null | undefined) {
  return (value ?? "")
    .toUpperCase()
    .replace(/[–—]/g, "-")
    .replace(/[\s_]+/g, "")
    .replace(/۰/g, "0");
}

function viscosityTokens(car: VerifiedCarSeed) {
  const declared = car.viscosity
    .split(/[\/،,;]|\s+یا\s+/)
    .map((item) => item.trim())
    .filter((item) => /\dW-?\d/i.test(item))
    .map(normalize);
  if (car.viscosity.includes("فاقد روغن")) return [];
  return [...new Set([...declared, ...combustionViscosityFallbacks.map(normalize)])];
}

function hasOne(text: string, values: string[]) {
  return values.some((value) => text.includes(normalize(value)));
}

function sourceText(text: string, car: VerifiedCarSeed) {
  return `${text.trim()}\n\nمنبع فنی: ${car.sources.technicalSpecUrl}\nمنبع مشخصات روغن: ${car.sources.oilSpecUrl}`;
}

function buildNotebookSections(car: VerifiedCarSeed) {
  const sourceTitle = `دفترچه و مشخصات فنی ${car.manufacturer} ${car.model}`;
  const sourceUrl = car.sources.technicalSpecUrl;
  const ev = car.viscosity.includes("فاقد روغن");
  return [
    { categoryId: 2, id: "fuel-filter", title: "فیلتر بنزین", tag: "سوخت", sourceTitle, sourceUrl, description: sourceText("فیلتر و مدار سوخت در سرویس دوره‌ای از نظر نشتی، گرفتگی و سلامت اتصالات بررسی شود.", car) },
    { categoryId: 3, id: "gearbox-oil", title: "روغن گیربکس", tag: "گیربکس", sourceTitle, sourceUrl, description: sourceText(car.gearboxDetails, car) },
    { categoryId: 1, id: "engine-oil", title: "روغن موتور", tag: "روانکار", sourceTitle, sourceUrl, description: sourceText(ev ? "این نسخه برقی است و روغن موتور احتراقی ندارد." : car.engineDetails, car) },
    { categoryId: 4, id: "brake-fluid", title: "روغن ترمز", tag: "ترمز", sourceTitle, sourceUrl, description: sourceText("مایع ترمز DOT 4 یا مشخصات درج‌شده در دفترچه همان تیپ استفاده شود و سطح مخزن دوره‌ای کنترل شود.", car) },
    { categoryId: 5, id: "oil-filter", title: "فیلتر روغن", tag: "فیلتر", sourceTitle, sourceUrl, description: sourceText("فیلتر روغن باید هم‌زمان با روغن موتور و طبق برنامه سرویس همان نسخه تعویض شود.", car) },
    { categoryId: 6, id: "air-filter", title: "فیلتر هوا", tag: "فیلتر", sourceTitle, sourceUrl, description: sourceText("فیلتر هوای موتور در سرویس دوره‌ای بررسی شود؛ در گردوغبار و رانندگی سنگین، بازه کنترل کوتاه‌تر باشد.", car) },
    { categoryId: 14, id: "cabin-filter", title: "فیلتر کابین", tag: "فیلتر", sourceTitle, sourceUrl, description: sourceText("فیلتر کابین با افت جریان هوا، بوی نامطبوع یا طبق برنامه سرویس تعویض شود.", car) },
    { categoryId: 7, id: "antifreeze", title: "ضدیخ و کولانت", tag: "خنک‌کاری", sourceTitle, sourceUrl, description: sourceText("از ضدیخ/کولانت هم‌نوع و مورد تأیید سازنده استفاده شود؛ اختلاط خنک‌کننده‌های ناشناخته ممنوع است.", car) },
    { categoryId: 49, id: "octane", title: "اکتان و احیای سوخت", tag: "سوخت", sourceTitle, sourceUrl, description: sourceText(ev ? "این نسخه برقی است و مکمل بنزین برای آن کاربرد ندارد." : "اکتان و شوینده سوخت جایگزین سوخت مناسب نیستند؛ فقط محصول معتبر و با دوز درج‌شده روی بسته مصرف شود.", car) },
    { categoryId: 33, id: "hydraulic-oil", title: "روغن هیدرولیک", tag: "هیدرولیک", sourceTitle, sourceUrl, description: sourceText("نوع روغن هیدرولیک یا فرمان باید با تیپ خودرو تطبیق داده شود؛ در نسخه‌های فرمان برقی، روغن هیدرولیک وجود ندارد.", car) },
  ];
}

function matchingProducts(car: VerifiedCarSeed, products: CatalogProduct[]) {
  const ev = car.viscosity.includes("فاقد روغن");
  const carText = normalize(`${car.gearboxDetails} ${car.engineDetails} ${car.model}`);
  const acceptedViscosities = new Set(viscosityTokens(car));
  const related = new Map<string, CatalogProduct>();

  for (const product of products) {
    const text = normalize(`${product.name} ${product.viscosity ?? ""} ${product.approvals ?? ""}`);
    const category = product.category.slug;

    if (!ev && category === "engine-oil") {
      const viscosity = normalize(product.viscosity) || text;
      if ([...acceptedViscosities].some((candidate) => viscosity.includes(candidate) || text.includes(candidate))) related.set(product.id, product);
    }

    if (category === "gear-oil") {
      const automatic = /اتومات|cvt|دولاچه|dct|automatic/.test(carText);
      const manual = /دنده.?دستی|manual|5دنده|6دنده/.test(carText);
      const gearMatch = automatic
        ? hasOne(text, ["ATF", "CVT", "CVTF", "DCT", "AL4"])
        : manual
          ? hasOne(text, ["75W", "80W", "GL-4", "GL-5", "دنده دستی"])
          : hasOne(text, ["ATF", "CVT", "75W", "80W"]);
      if (gearMatch) related.set(product.id, product);
    }

    if (category === "accessories" && !ev) {
      // Accessories are intentionally mapped by function; the notebook panel
      // separates octane, coolant, brake and hydraulic items by keywords.
      if (hasOne(text, ["اکتان", "سوخت", "انژکتور", "کاتالیست", "ضدیخ", "کولانت", "خنک", "DOT", "ترمز", "هیدرولیک"])) {
        related.set(product.id, product);
      }
    }
  }

  return [...related.values()];
}

async function main() {
  const cars = verifiedCars.filter((car) => MVM_SLUGS.includes(car.slug as (typeof MVM_SLUGS)[number]));
  if (cars.length !== MVM_SLUGS.length) throw new Error(`Expected ${MVM_SLUGS.length} MVM records, found ${cars.length}.`);

  const products = await prisma.product.findMany({
    where: { NOT: { slug: { startsWith: "deleted-" } } },
    select: { id: true, slug: true, name: true, viscosity: true, approvals: true, category: { select: { slug: true, name: true } } },
  });

  for (const car of cars) {
    const mappedProducts = matchingProducts(car, products);
    const engineProducts = mappedProducts.filter((product) => product.category.slug === "engine-oil");
    const savedCar = await prisma.car.upsert({
      where: { slug: car.slug },
      update: {
        manufacturer: car.manufacturer,
        model: car.model,
        isActive: true,
        generation: car.generation,
        imageUrl: `/vehicles/mvm/${car.slug}.webp`,
        engineCode: car.engineCode,
        engineType: car.engineType,
        yearFrom: car.yearFrom,
        yearTo: car.yearTo,
        viscosity: car.viscosity,
        oilCapacityLit: car.oilCapacityLit,
        specification: car.specification,
        overviewDetails: sourceText(car.overviewDetails, car),
        engineDetails: sourceText(car.engineDetails, car),
        gearboxDetails: sourceText(car.gearboxDetails, car),
        maintenanceInfo: sourceText(car.maintenanceInfo, car),
        notebookSections: buildNotebookSections(car),
      },
      create: {
        slug: car.slug,
        manufacturer: car.manufacturer,
        model: car.model,
        isActive: true,
        generation: car.generation,
        imageUrl: `/vehicles/mvm/${car.slug}.webp`,
        engineCode: car.engineCode,
        engineType: car.engineType,
        yearFrom: car.yearFrom,
        yearTo: car.yearTo,
        viscosity: car.viscosity,
        oilCapacityLit: car.oilCapacityLit,
        specification: car.specification,
        overviewDetails: sourceText(car.overviewDetails, car),
        engineDetails: sourceText(car.engineDetails, car),
        gearboxDetails: sourceText(car.gearboxDetails, car),
        maintenanceInfo: sourceText(car.maintenanceInfo, car),
        notebookSections: buildNotebookSections(car),
      },
    });

    await prisma.$transaction([
      prisma.productCar.deleteMany({ where: { carId: savedCar.id } }),
      prisma.productCar.createMany({
        data: mappedProducts.map((product) => ({ productId: product.id, carId: savedCar.id, note: `اتصال خودکار بر اساس دسته و مشخصات ${car.model}` })),
        skipDuplicates: true,
      }),
      prisma.carMaintenanceTask.upsert({
        where: { carId_title: { carId: savedCar.id, title: "تعویض روغن موتور و فیلتر روغن" } },
        update: { description: car.engineDetails, priority: 1, recommendedProductSlugs: engineProducts.map((product) => product.slug) },
        create: { carId: savedCar.id, title: "تعویض روغن موتور و فیلتر روغن", description: car.engineDetails, priority: 1, recommendedProductSlugs: engineProducts.map((product) => product.slug) },
      }),
      prisma.carMaintenanceTask.upsert({
        where: { carId_title: { carId: savedCar.id, title: "بازدید روغن گیربکس و انتقال قدرت" } },
        update: { description: car.gearboxDetails, priority: 2 },
        create: { carId: savedCar.id, title: "بازدید روغن گیربکس و انتقال قدرت", description: car.gearboxDetails, priority: 2 },
      }),
    ]);

    console.log(`${car.slug}: ${mappedProducts.length} related products (${engineProducts.length} engine oils)`);
  }
}

main().catch((error) => { console.error(error); process.exitCode = 1; }).finally(() => prisma.$disconnect());
