import { StructuredData } from "@/components/seo/structured-data";
import { formatMediaDuration, getManagedEmbedUrl, getManagedPage, parseManagedSchema, sanitizeManagedHtml } from "@/lib/managed-page";

export async function ManagedPageSections({ pageKey, position = "both", includeFaq = true }: { pageKey: string; position?: "top" | "bottom" | "both"; includeFaq?: boolean }) {
  const page = await getManagedPage(pageKey);
  if (!page) return null;
  const showTop = position === "top" || position === "both";
  const showBottom = position === "bottom" || position === "both";
  const visibleVideo = page.videoEnabled ? page.media.filter((item) => item.type === "VIDEO") : [];
  const visibleAudio = page.audioEnabled ? page.media.filter((item) => item.type === "AUDIO") : [];
  const customSchema = parseManagedSchema(page.customSchemaJson);
  return (
    <>
      {customSchema ? <StructuredData data={customSchema} /> : null}
      {showTop && page.topContent ? <RichContent html={page.topContent} /> : null}
      {showTop && includeFaq && page.faqEnabled && page.faqs.length ? <FaqSection faqs={page.faqs} /> : null}
      {showTop && visibleVideo.length ? <VideoSection media={visibleVideo} /> : null}
      {showTop && visibleAudio.length ? <AudioSection media={visibleAudio} /> : null}
      {showBottom && page.bottomContent ? <RichContent html={page.bottomContent} /> : null}
    </>
  );
}

function RichContent({ html }: { html: string }) {
  return <article className="managed-rich-content rounded-2xl border border-border bg-surface p-4 text-sm leading-8 text-text-muted sm:p-6" dangerouslySetInnerHTML={{ __html: sanitizeManagedHtml(html) }} />;
}

function FaqSection({ faqs }: { faqs: Array<{ id: string; question: string; answer: string }> }) {
  return <section className="space-y-3" aria-labelledby="managed-faq-title"><h2 className="t-h2" id="managed-faq-title">سوالات متداول</h2><div className="divide-y divide-border rounded-2xl border border-border bg-surface">{faqs.map((faq) => <details className="group p-4" key={faq.id}><summary className="cursor-pointer list-none font-extrabold text-text-strong marker:hidden">{faq.question}<span className="float-left text-primary-accent-strong transition group-open:rotate-45">+</span></summary><div className="mt-3 border-t border-border pt-3 text-sm leading-8 text-text-muted">{faq.answer}</div></details>)}</div></section>;
}

function VideoSection({ media }: { media: Array<{ id: string; title: string; description: string | null; sourceUrl: string | null; fileUrl: string | null; coverUrl: string | null; coverAlt: string | null; coverTitle: string | null; durationSeconds: number | null }> }) {
  return <section className="space-y-3" aria-labelledby="managed-video-title"><h2 className="t-h2" id="managed-video-title">ویدیوهای راهنما</h2><div className="grid gap-4 md:grid-cols-2">{media.map((item) => <article className="overflow-hidden rounded-2xl border border-border bg-surface" key={item.id}>{item.fileUrl ? <video className="aspect-video w-full bg-black object-cover" controls poster={item.coverUrl ?? undefined} preload="metadata" src={item.fileUrl} title={item.coverTitle ?? item.title} aria-label={item.coverAlt ?? item.title} /> : <div className="aspect-video bg-black">{getManagedEmbedUrl(item.sourceUrl) ? <iframe className="h-full w-full" title={item.coverTitle ?? item.title} src={getManagedEmbedUrl(item.sourceUrl) ?? undefined} aria-label={item.coverAlt ?? item.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen /> : null}</div>}<div className="space-y-1 p-4"><h3 className="font-extrabold text-text-strong">{item.title}</h3>{item.description ? <p className="text-xs leading-6 text-text-muted">{item.description}</p> : null}{formatMediaDuration(item.durationSeconds) ? <p className="text-[11px] text-text-muted">مدت: {formatMediaDuration(item.durationSeconds)}</p> : null}</div></article>)}</div></section>;
}

function AudioSection({ media }: { media: Array<{ id: string; title: string; description: string | null; sourceUrl: string | null; fileUrl: string | null; transcript: string | null; durationSeconds: number | null }> }) {
  return <section className="space-y-3" aria-labelledby="managed-audio-title"><h2 className="t-h2" id="managed-audio-title">ویس‌های راهنما</h2><div className="grid gap-4 md:grid-cols-2">{media.map((item) => <article className="rounded-2xl border border-border bg-surface p-4" key={item.id}><h3 className="font-extrabold text-text-strong">{item.title}</h3>{item.description ? <p className="mt-1 text-xs leading-6 text-text-muted">{item.description}</p> : null}{item.fileUrl || item.sourceUrl ? <audio className="mt-4 w-full" controls preload="metadata" src={item.fileUrl ?? item.sourceUrl ?? undefined} /> : null}{formatMediaDuration(item.durationSeconds) ? <p className="mt-2 text-[11px] text-text-muted">مدت: {formatMediaDuration(item.durationSeconds)}</p> : null}{item.transcript ? <details className="mt-4 border-t border-border pt-3"><summary className="cursor-pointer text-xs font-bold text-primary-accent-strong">مشاهده متن پیاده‌شده</summary><div className="managed-rich-content mt-2 text-xs leading-7 text-text-muted" dangerouslySetInnerHTML={{ __html: sanitizeManagedHtml(item.transcript) }} /></details> : null}</article>)}</div></section>;
}
