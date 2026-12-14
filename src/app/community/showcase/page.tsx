// ============================================================
// /community/showcase — Vitrine de Projets : galerie des
// réalisations publiées par les élèves (modèle ShowcaseProject).
// Bouton « Tester » : exécution sandbox JS/HTML côté navigateur.
// ============================================================
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { timeAgo } from "@/lib/time";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { ShowcaseGrid, type ShowcaseItem } from "@/components/community/showcase-grid";
import { IconPresentation, IconLogin } from "@tabler/icons-react";

export const metadata: Metadata = { title: "Vitrine de Projets" };

export const dynamic = "force-dynamic";

export default async function ShowcasePage() {
  const rows = await prisma.showcaseProject.findMany({
    orderBy: { createdAt: "desc" },
    take: 24,
  });

  const projects: ShowcaseItem[] = rows.map(r => ({
    id: r.id,
    title: r.title,
    summary: r.summary,
    language: r.language,
    code: r.code,
    authorName: r.authorName,
    createdAtLabel: timeAgo(r.createdAt),
  }));

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        {/* En-tête */}
        <header className="card-flat overflow-hidden p-0">
          <div className="bg-primary px-6 py-8 text-white sm:px-8">
            <h1 className="flex items-center gap-3 text-2xl font-extrabold sm:text-3xl">
              <IconPresentation size={30} className="text-accent" /> Vitrine de Projets
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-white/85">
              Les meilleurs projets publiés par les élèves : parcours terminés, projets guidés réussis et
              créations originales. Inspecte le code et teste les projets interactifs directement ici.
            </p>
            <p className="mt-3 flex items-center gap-1.5 text-xs font-bold text-accent">
              <IconLogin size={14} />
              Tu veux publier le tien ? Termine un projet guidé dans <a href="/builds" className="underline decoration-accent decoration-2 underline-offset-2">Projets (Builds)</a> ou soumets-le au <a href="/community/monthly-challenge" className="underline decoration-accent decoration-2 underline-offset-2">défi mensuel</a>.
            </p>
          </div>
        </header>

        {/* Galerie */}
        <section className="mt-7" aria-label="Projets publiés">
          {projects.length === 0 ? (
            <p className="card-flat p-8 text-center text-sm font-semibold text-ink-muted">
              Aucun projet publié pour le moment — sois le premier !
            </p>
          ) : (
            <ShowcaseGrid projects={projects} />
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}
