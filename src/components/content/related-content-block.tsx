import Link from "next/link";

export function RelatedContentBlock({ items, title = "محتوای مرتبط" }: { items: Array<{ id: string; type: string; title: string; slug: string; description?: string | null }>; title?: string }) {
  if (!items.length) return null;
  return <section className="space-y-4 rounded-2xl border border-border bg-surface-secondary p-5" aria-label={title}><h2 className="section-title">{title}</h2><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{items.map((item) => <Link key={`${item.type}-${item.id}`} href={item.slug} className="rounded-xl bg-white p-4 transition hover:-translate-y-0.5 hover:shadow-sm"><span className="text-xs font-bold text-primary-accent-strong">{item.type === "BLOG" ? "مقاله" : item.type === "CAR" ? "خودرو" : item.type === "PRODUCT" ? "محصول" : item.type}</span><b className="mt-2 block text-sm">{item.title}</b>{item.description ? <p className="mt-2 line-clamp-2 text-xs leading-6 text-text-muted">{item.description}</p> : null}</Link>)}</div></section>;
}
