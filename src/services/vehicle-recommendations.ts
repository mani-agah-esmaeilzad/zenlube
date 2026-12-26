import prisma from "@/lib/prisma";
import { evaluateVehicleCompatibility } from "@/lib/vehicle-compatibility";

export async function getVehicleRecommendationPreview(carId: string) {
  const mappings = await prisma.productCar.findMany({ where: { carId }, include: { car: true, product: { include: { brand: true, category: true } } } });
  return mappings.map((mapping) => { const result = evaluateVehicleCompatibility({ product: mapping.product, vehicle: mapping.car, requirements: (mapping.requirements ?? {}) as never, mappingViscosity: mapping.viscosityOverride, mappingYearFrom: mapping.yearFrom, mappingYearTo: mapping.yearTo, mappingEngineCode: mapping.engineCode }); return { mappingId: mapping.id, productId: mapping.productId, productName: mapping.product.name, verified: mapping.isVerified, sourceName: mapping.sourceName, sourceUrl: mapping.sourceUrl, ...result, excluded: !mapping.isVerified ? [...result.excluded, "رابطه هنوز توسط مدیر تأیید نشده است."] : result.excluded, matches: mapping.isVerified && result.matches }; });
}
