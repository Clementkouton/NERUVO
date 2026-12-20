// ============================================================
// /community/30-nites — Défi #30NitesOfCode : 30 jours
// consécutifs de code. Grille visuelle de 30 cases (jaunes une
// fois validées), validation quotidienne réelle via le modèle
// NiteDay + API /api/community/nites (idempotent par jour).
// ============================================================
import type { Metadata } from "next";
import {
  IconFlame,
  IconBolt,
  IconCalendarHeart,
  IconTrophy,
} from "@/lib/icons";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { NitesGrid } from "@/components/community/nites-grid";

export const metadata: Metadata = { title: "#30NitesOfCode" };

export const dynamic = "force-dynamic";

const TOTAL = 30;

function startOfDay(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

export default async function ThirtyNitesPage() {
  const session = await getSession();

  const days = session
    ? await prisma.niteDay.findMany({
        where: { userId: session.id },
        orderBy: { dayIndex: "asc" },
        select: { dayIndex: true, completedAt: true },
      })
    : [];

  const todayKey = startOfDay(new Date());
  const last = days[days.length - 1];
  const validatedToday = last ? startOfDay(last.completedAt) === todayKey : false;
  const chainBroken = last ? !validatedToday && todayKey - startOfDay(last.completedAt) > 86_400_000 : false;
  const finished = days.length >= TOTAL && !chainBroken;

  // Statistiques publiques (démo motivante pour les visiteurs)
  const finishers = await prisma.userBadge.findMany({
    where: { badge: { code: "nites-30" } },
    include: { user: { select: { name: true } } },
    take: 5,
    orderBy: { earnedAt: "desc" },
  });

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        {/* Bandeau */}
        <header className="card-flat overflow-hidden p-0">
          <div className="bg-primary px-6 py-8 text-white sm:px-8">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-accent">
              <IconFlame size={16} /> Défi d&apos;engagement
            </p>
            <h1 className="mt-1.5 text-2xl font-extrabold sm:text-3xl">#30NitesOfCode</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-white/85">
              Code 30 jours consécutifs, même 15 minutes par nuit. Chaque journée validée remplit une case de la
              grille — la chaîne complète débloque le badge exclusif <strong className="text-accent">30 Nites Of Code</strong>.
              Rompre la chaîne remet la grille à zéro : la régularité est la règle du jeu.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="flex items-center gap-1.5 rounded-xl border-2 border-white/25 bg-white/10 px-3 py-1.5 text-xs font-bold">
                <IconBolt size={14} className="text-accent" /> +5 XP par jour validé
              </span>
              <span className="flex items-center gap-1.5 rounded-xl border-2 border-white/25 bg-white/10 px-3 py-1.5 text-xs font-bold">
                <IconCalendarHeart size={14} className="text-accent" /> 1 validation maximum par jour
              </span>
            </div>
          </div>
        </header>

        {/* Grille */}
        <section className="mt-6" aria-label="Grille des 30 jours">
          {session ? (
            <NitesGrid
              authed
              completedDays={chainBroken ? [] : days.map(d => d.dayIndex)}
              validatedToday={validatedToday && !chainBroken}
              finished={finished}
              chainBroken={chainBroken && days.length > 0}
            />
          ) : (
            <NitesGrid authed={false} completedDays={[1, 2, 3, 4, 5, 6, 7]} validatedToday={false} finished={false} />
          )}
        </section>

        {/* Comment ça marche */}
        <section className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="card-flat p-5">
            <p className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-sm font-extrabold text-white">1</p>
            <h3 className="mt-3 text-sm font-extrabold text-ink-dark dark:text-ink-on-dark">Code au moins 15 min</h3>
            <p className="mt-1 text-xs leading-5 text-ink-muted">Une leçon, un défi /practice ou quelques lignes de projet : tout compte.</p>
          </div>
          <div className="card-flat p-5">
            <p className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-sm font-extrabold text-white">2</p>
            <h3 className="mt-3 text-sm font-extrabold text-ink-dark dark:text-ink-on-dark">Valide ta journée ici</h3>
            <p className="mt-1 text-xs leading-5 text-ink-muted">Un clic par jour, vérifié côté serveur — impossible de tricher en validant plusieurs fois.</p>
          </div>
          <div className="card-flat p-5">
            <p className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-sm font-extrabold text-white">3</p>
            <h3 className="mt-3 text-sm font-extrabold text-ink-dark dark:text-ink-on-dark">Ne romps pas la chaîne</h3>
            <p className="mt-1 text-xs leading-5 text-ink-muted">Un jour manqué remet la grille à zéro. Au jour 21, le déclic opère.</p>
          </div>
        </section>

        {/* Finishers */}
        {finishers.length > 0 && (
          <section className="card-flat mt-6 p-6">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-ink-dark dark:text-ink-on-dark">
              <IconTrophy size={20} className="text-accent" /> Derniers finishers
            </h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {finishers.map(f => (
                <li key={f.id} className="flex items-center gap-1.5 rounded-xl border-2 border-accent bg-accent-soft px-3 py-1.5 text-xs font-bold text-primary dark:bg-[#161F33] dark:text-accent">
                  <IconFlame size={14} /> {f.user.name}
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}
