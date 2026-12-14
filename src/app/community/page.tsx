// ============================================================
// /community — Fil Communautaire (méga-menu Codédex).
// Page publique : lecture libre ; likes/commentaires/publier
// via les APIs /api/community/* (authentification requise).
// ============================================================
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { timeAgo } from "@/lib/time";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { CommunityFeed, type FeedPost } from "@/components/community/feed";
import { IconMessages, IconTrophy, IconPresentation } from "@tabler/icons-react";

export const metadata: Metadata = { title: "Communauté" };

export const dynamic = "force-dynamic";

export default async function CommunityPage() {
  const session = await getSession();

  const rows = await prisma.communityPost.findMany({
    orderBy: { createdAt: "desc" },
    take: 30,
    include: {
      user: { select: { name: true, username: true } },
      likes: { select: { userId: true } },
      comments: {
        orderBy: { createdAt: "asc" },
        include: { user: { select: { name: true, username: true } } },
      },
    },
  });

  const posts: FeedPost[] = rows.map(r => ({
    id: r.id,
    title: r.title,
    body: r.body,
    createdAtLabel: timeAgo(r.createdAt),
    author: { name: r.user.name, username: r.user.username },
    likes: r.likes.length,
    likedByMe: session ? r.likes.some(l => l.userId === session.id) : false,
    comments: r.comments.map(c => ({
      id: c.id,
      body: c.body,
      createdAtLabel: timeAgo(c.createdAt),
      author: { name: c.user.name, username: c.user.username },
    })),
  }));

  const totalLikes = rows.reduce((s, r) => s + r.likes.length, 0);
  const totalComments = rows.reduce((s, r) => s + r.comments.length, 0);

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        {/* En-tête */}
        <header className="card-flat overflow-hidden p-0">
          <div className="bg-primary px-6 py-8 text-white sm:px-8">
            <h1 className="flex items-center gap-3 text-2xl font-extrabold sm:text-3xl">
              <IconMessages size={30} className="text-accent" /> Fil Communautaire
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-white/85">
              Partage tes avancées, aide les autres et célèbre chaque déclic. Une communauté qui apprend
              ensemble retient deux fois plus.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-xl border-2 border-white/25 bg-white/10 px-3 py-1.5 text-xs font-bold">
                {rows.length} publications
              </span>
              <span className="rounded-xl border-2 border-white/25 bg-white/10 px-3 py-1.5 text-xs font-bold">
                {totalLikes} j&apos;aime
              </span>
              <span className="rounded-xl border-2 border-white/25 bg-white/10 px-3 py-1.5 text-xs font-bold">
                {totalComments} commentaires
              </span>
            </div>
          </div>
        </header>

        {/* Navigations rapides */}
        <nav className="mt-5 grid gap-3 sm:grid-cols-3">
          <a href="/community/showcase" className="card-flat flex items-center gap-3 p-4 transition-colors hover:border-accent">
            <IconPresentation size={22} className="shrink-0 text-primary dark:text-accent" />
            <span>
              <span className="block text-sm font-extrabold text-ink-dark dark:text-ink-on-dark">Vitrine de Projets</span>
              <span className="block text-xs text-ink-muted">Les meilleures réalisations</span>
            </span>
          </a>
          <a href="/community/monthly-challenge" className="card-flat flex items-center gap-3 p-4 transition-colors hover:border-accent">
            <IconTrophy size={22} className="shrink-0 text-primary dark:text-accent" />
            <span>
              <span className="block text-sm font-extrabold text-ink-dark dark:text-ink-on-dark">Défi Mensuel</span>
              <span className="block text-xs text-ink-muted">Compétition du mois</span>
            </span>
          </a>
          <a href="/community/30-nites" className="card-flat flex items-center gap-3 p-4 transition-colors hover:border-accent">
            <IconMessages size={22} className="shrink-0 text-primary dark:text-accent" />
            <span>
              <span className="block text-sm font-extrabold text-ink-dark dark:text-ink-on-dark">#30NitesOfCode</span>
              <span className="block text-xs text-ink-muted">30 jours consécutifs</span>
            </span>
          </a>
        </nav>

        {/* Fil */}
        <section className="mt-6" aria-label="Publications">
          <CommunityFeed posts={posts} authed={Boolean(session)} />
        </section>
      </main>
      <Footer />
    </div>
  );
}
