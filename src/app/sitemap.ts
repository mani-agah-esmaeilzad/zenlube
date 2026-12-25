import type { MetadataRoute } from "next";

import { buildSitemapData } from "@/lib/sitemap-data";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { entries } = await buildSitemapData();
  return entries;
}
