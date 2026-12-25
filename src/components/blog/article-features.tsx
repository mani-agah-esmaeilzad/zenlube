"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { ArticleHeading } from "@/lib/article-features";

export function ArticleToc({ headings }: { headings: ArticleHeading[] }) {
  if (!headings.length) return null;
  return <nav className="rounded-2xl border border-border bg-surface p-4" aria-label="فهرست مطالب"><p className="text-sm font-black text-text-strong">فهرست مطالب</p><ol className="mt-3 space-y-2">{headings.map((heading) => <li key={heading.id} className={heading.level === 2 ? "" : "pr-4"}><Link href={`#${heading.id}`} className="text-sm font-bold text-text-muted transition hover:text-primary-accent-strong">{heading.text}</Link></li>)}</ol></nav>;
}

export function ReadingProgress() {
  const [progress, setProgress] = useState(0);
  useEffect(() => { const update = () => { const max = document.documentElement.scrollHeight - window.innerHeight; setProgress(max > 0 ? Math.min(100, Math.round((window.scrollY / max) * 100)) : 0); }; update(); window.addEventListener("scroll", update, { passive: true }); return () => window.removeEventListener("scroll", update); }, []);
  return <div className="fixed inset-x-0 top-0 z-[100] h-1 bg-transparent" aria-hidden="true"><div className="h-full bg-primary-accent-strong transition-[width]" style={{ width: `${progress}%` }} /></div>;
}

export function AuthorBox({ author }: { author: { slug: string; fullName: string; profilePhoto?: string | null; photoAlt?: string | null; jobTitle?: string | null; shortBio?: string | null; expertise?: string[] } | null }) {
  if (!author) return null;
  return <section className="rounded-2xl border border-border bg-surface p-5"><div className="flex items-start gap-4">{author.profilePhoto ? <img src={author.profilePhoto} alt={author.photoAlt ?? author.fullName} className="h-16 w-16 rounded-full object-cover" loading="lazy" /> : <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-accent/15 text-xl font-black text-primary-accent-strong">{author.fullName.slice(0, 1)}</div>}<div><Link href={`/authors/${author.slug}`} className="text-base font-black text-text-strong hover:text-primary-accent-strong">{author.fullName}</Link>{author.jobTitle ? <p className="mt-1 text-xs font-bold text-primary-accent-strong">{author.jobTitle}</p> : null}{author.shortBio ? <p className="mt-2 text-sm leading-7 text-text-muted">{author.shortBio}</p> : null}{author.expertise?.length ? <div className="mt-2 flex flex-wrap gap-2">{author.expertise.map((item) => <span key={item} className="rounded-full bg-white px-2 py-1 text-[11px] font-bold text-text-muted">{item}</span>)}</div> : null}</div></div></section>;
}
