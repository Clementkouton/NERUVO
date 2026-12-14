// ============================================================
// /blog/[slug] — détail d'un article du blog (markdown rendu
// avec react-markdown + styles .md-body des leçons).
// ============================================================
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/time";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { IconArrowLeft, IconClockHour3, IconUser } from "@tabler/icons-react";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await prisma.blogPost.findUnique({ where: { slug }, select: { title: true, excerpt: true } });
  if (!article) return { title: "Article" };
  return { title: article.title, description: article.excerpt };
}

export default async function BlogArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = await prisma.blogPost.findUnique({ where: { slug } });
  if (!article) notFound();

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <Link href="/blog" className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline dark:text-accent">
          <IconArrowLeft size={16} /> Tous les articles
        </Link>

        <article className="card-flat mt-4 p-6 sm:p-9">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-ink-muted">
            <span className="rounded-lg bg-accent px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide text-primary">
              {article.category}
            </span>
            <span className="flex items-center gap-1">
              <IconClockHour3 size={13} /> {article.readMinutes} min de lecture
            </span>
            <span className="flex items-center gap-1">
              <IconUser size={13} /> {article.authorName}
            </span>
            <span>· {formatDate(article.publishedAt)}</span>
          </p>

          <h1 className="mt-4 text-2xl font-extrabold leading-tight text-ink-dark sm:text-3xl dark:text-ink-on-dark">
            {article.title}
          </h1>
          <p className="mt-3 border-l-4 border-accent pl-4 text-[15px] italic leading-7 text-ink-muted">
            {article.excerpt}
          </p>

          <div className="md-body mt-6">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{article.content}</ReactMarkdown>
          </div>
        </article>
      </main>
      <Footer />
    </div>
  );
}
