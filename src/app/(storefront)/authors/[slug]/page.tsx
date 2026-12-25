import Link from "next/link";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { BlogCard } from "@/components/blog/blog-card";

export const dynamic = "force-dynamic";

export default async function AuthorPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const author = await prisma.author.findFirst({ where: { slug, isActive: true, noIndex: false }, include: { posts: { where: { status: "PUBLISHED", publishedAt: { lte: new Date() } }, include: { category: true }, orderBy: { publishedAt: "desc" } } } });
  if (!author) notFound();
  return <div className="container-zen py-8" dir="rtl"><Link href="/blog" className="text-sm font-bold text-primary-accent-strong">بازگشت به مجله</Link><header className="mt-5 rounded-3xl border border-border bg-surface p-6"><div className="flex items-start gap-4">{author.profilePhoto ? <img src={author.profilePhoto} alt={author.photoAlt ?? author.fullName} className="h-24 w-24 rounded-full object-cover" /> : <div className="flex h-24 w-24 items-center justify-center rounded-full bg-primary-accent/15 text-3xl font-black text-primary-accent-strong">{author.fullName.slice(0, 1)}</div>}<div><h1 className="text-2xl font-black text-text-strong">{author.fullName}</h1>{author.jobTitle ? <p className="mt-1 text-sm font-bold text-primary-accent-strong">{author.jobTitle}</p> : null}<p className="mt-3 max-w-2xl text-sm leading-8 text-text-muted">{author.biography ?? author.shortBio}</p></div></div></header><section className="mt-8"><h2 className="text-xl font-black text-text-strong">مقالات نویسنده</h2><div className="mt-4 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{author.posts.map((post) => <BlogCard key={post.id} post={post} />)}</div></section></div>;
}
