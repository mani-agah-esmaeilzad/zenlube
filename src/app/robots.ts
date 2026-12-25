import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { getPublicTextSetting } from "@/lib/site-settings";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const custom = await getPublicTextSetting("seo.robots");
  const lines = (custom ?? "").split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const disallow = lines.filter((line) => /^disallow:/i.test(line)).map((line) => line.replace(/^disallow:\s*/i, "")).filter(Boolean);
  const allow = lines.filter((line) => /^allow:/i.test(line)).map((line) => line.replace(/^allow:\s*/i, "")).filter(Boolean);
  const sitemap = lines.find((line) => /^sitemap:/i.test(line))?.replace(/^sitemap:\s*/i, "") || `${SITE_URL}/sitemap.xml`;
  return {
    rules: {
      userAgent: "*",
      allow: allow.length ? allow : ["/", "/api/torob/products"],
      disallow: disallow.length ? disallow : ["/api/"],
    },
    sitemap,
    host: SITE_URL,
  };
}
