// ============================================================
// /blog — Blog & Guides : articles pédagogiques sur la
// programmation et l'IA (modèle BlogPost, semés par
// scripts/seed-community.ts).
// ============================================================
import type { Metadata } from "next";
import {
  IconBook,
  IconClockHour3,
  IconArrowRight,
} from "@/lib/icons";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/time";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

export const metadata: Metadata = { title: "Blog & Guides" };

export const dynamic = "force-dynamic";

const CATEGORY_STYLES: Record<string, string> = {
  Technique: "bg-primary text-white",
  Carrière: "bg-accent text-primary",
  IA: "bg-primary-soft text-white",
  Méthode: "bg-accent-soft text-primary border-2 border-accent",
};

export default async function BlogPage() {
  const articles = await prisma.blogPost.findMany({
    orderBy: { publishedAt: "desc" },
  });

  const [featured, ...rest] = articles;

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        {/* En-tête */}
        <header className="card-flat overflow-hidden p-0">
          <div className="bg-primary px-6 py-8 text-white sm:px-8">
            <h1 className="flex items-center gap-3 text-2xl font-extrabold sm:text-3xl">
              <IconBook size={30} className="text-accent" /> Blog &amp; Guides
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-white/85">
              Articles techniques, méthodes d&apos;apprentissage et conseils carrière pour progresser
              efficacement — écrits par l&apos;équipe et la communauté NERUVO.
            </p>
          </div>
        </header>

        {articles.length === 0 ? (
          <p className="card-flat mt-6 p-8 text-center text-sm font-semibold text-ink-muted">
            Les premiers articles arrivent bientôt !
          </p>
        ) : (
          <>
            {/* Article vedette */}
            {featured && (
              <Link
                href={`/blog/${featured.slug}`}
                className="card-flat mt-6 block min-w-0 p-6 transition-colors hover:border-accent sm:p-8"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-lg px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide ${CATEGORY_STYLES[featured.category] ?? "bg-surface-subtle text-ink-muted"}`}>
                    {featured.category}
                  </span>
                  <span className="flex items-center gap-1 text-xs font-semibold text-ink-muted">
                    <IconClockHour3 size={13} /> {featured.readMinutes} min de lecture
                  </span>
                  <span className="text-xs text-ink-muted">· {formatDate(featured.publishedAt)}</span>
                </div>
                <h2 className="mt-3 min-w-0 break-words text-xl font-extrabold leading-snug text-ink-dark sm:text-2xl dark:text-ink-on-dark">
                  {featured.title}
                </h2>
                <p className="mt-2 max-w-3xl text-sm leading-6 text-ink-muted">{featured.excerpt}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-extrabold text-primary dark:text-accent">
                  Lire l&apos;article <IconArrowRight size={16} />
                </span>
              </Link>
            )}

            {/* Grille des articles */}
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map(a => (
                <Link key={a.id} href={`/blog/${a.slug}`} className="card-flat flex min-w-0 flex-col p-5 transition-colors hover:border-accent">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-lg px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide ${CATEGORY_STYLES[a.category] ?? "bg-surface-subtle text-ink-muted"}`}>
                      {a.category}
                    </span>
                    <span className="flex items-center gap-1 text-xs font-semibold text-ink-muted">
                      <IconClockHour3 size={13} /> {a.readMinutes} min
                    </span>
                  </div>
                  <h3 className="mt-3 min-w-0 break-words text-[17px] font-extrabold leading-snug text-ink-dark dark:text-ink-on-dark">{a.title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-6 text-ink-muted">{a.excerpt}</p>
                  <p className="mt-3 flex items-center justify-between text-xs font-bold text-ink-dark dark:text-ink-dark-muted">
                    <span>{a.authorName} · {formatDate(a.publishedAt)}</span>
                    <IconArrowRight size={15} className="text-accent" />
                  </p>
                </Link>
              ))}
            </div>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
