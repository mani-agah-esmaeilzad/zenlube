import Link from "next/link";
export function CompareButton({ productId }: { productId: string }) { return <Link href={`/compare?add=${encodeURIComponent(productId)}`} className="inline-flex min-h-9 items-center rounded-lg border border-border px-2 text-[11px] font-bold text-text-muted transition hover:border-primary hover:text-primary" aria-label="افزودن به مقایسه">مقایسه</Link>; }
