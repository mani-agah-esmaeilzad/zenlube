import Link from "next/link";
import prisma from "@/lib/prisma";
import { sanitizeManagedHtml } from "@/lib/managed-page";

export async function HomepageBlocks() {
  if (process.env.NEXT_PHASE === "phase-production-build") return null;
  const blocks = await prisma.homepageBlock.findMany({ where: { isActive: true, status: "PUBLISHED" }, orderBy: [{ sortOrder: "asc" }, { updatedAt: "desc" }] }).catch(() => []);
  const resolvedBlocks = await Promise.all(blocks.map(async (block) => {
    const settings = block.settings && typeof block.settings === "object" ? block.settings as { items?: Array<{ label?: string; href?: string }>; productSlugs?: string[]; categorySlugs?: string[]; articleSlugs?: string[] } : {};
    const items = [...(settings.items?.filter((item) => item.label && item.href) ?? [])];
    if (settings.productSlugs?.length) { const products = await prisma.product.findMany({ where: { slug: { in: settings.productSlugs }, stock: { gt: 0 } }, select: { name: true, slug: true }, take: block.displayLimit }); products.forEach((product) => items.push({ label: product.name, href: `/products/${product.slug}` })); }
    if (settings.categorySlugs?.length) { const categories = await prisma.category.findMany({ where: { slug: { in: settings.categorySlugs } }, select: { name: true, slug: true }, take: block.displayLimit }); categories.forEach((category) => items.push({ label: category.name, href: `/categories/${category.slug}` })); }
    return { block, items: items.slice(0, block.displayLimit) };
  }));
  return <div className="space-y-6">{resolvedBlocks.map(({ block, items }) => { const image = block.imageUrl; if (!block.title && !block.description && !items.length && !image && !block.buttonHref) return null; return <section className={`container-zen ${!block.desktopVisible ? "lg:hidden" : ""} ${!block.mobileVisible ? "max-lg:hidden" : ""}`} key={block.id}><div className="overflow-hidden rounded-3xl border border-border bg-surface p-5">{image ? <img alt={block.imageAlt || block.title || "تصویر بخش صفحه اصلی"} className="mb-4 max-h-72 w-full rounded-2xl object-cover" src={image} title={block.imageTitle || block.title || ""} /> : null}{block.title ? <h2 className="t-h2">{block.title}</h2> : null}{block.description ? <div className="managed-rich-content mt-2 text-sm leading-7 text-text-muted" dangerouslySetInnerHTML={{ __html: sanitizeManagedHtml(block.description) }} /> : null}{items.length ? <div className="mt-4 flex flex-wrap gap-2">{items.map((item) => <Link className="btn-secondary" href={item.href!} key={`${item.href}-${item.label}`}>{item.label}</Link>)}</div> : null}{block.buttonHref ? <Link className="btn-primary mt-4" href={block.buttonHref}>{block.buttonLabel || "مشاهده بیشتر"}</Link> : null}</div></section>; })}</div>;
}
