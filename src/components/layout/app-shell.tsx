"use client";

// ============================================================
// NERUVO — App Shell style Finexy : sidebar fixe (w-64) pliable
// sur mobile + topbar dédiée (h-16). Charte flat #0A1D56 / #FFA500,
// zéro dégradé, icônes Tabler exclusivement.
// ============================================================
import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  IconLayoutDashboard, IconSchool, IconTarget, IconRocket, IconTrophy, IconCertificate,
  IconSettings, IconLogout, IconSearch, IconFlame, IconBolt, IconMenu, IconX, IconCrown, IconChevronRight,
} from "@tabler/icons-react";
import { ThemeToggle } from "./theme-toggle";
import { UserMenu } from "./user-menu";
import { cn } from "@/lib/utils";
import type { SessionPayload } from "@/types/auth";

export interface ShellUser extends SessionPayload {
  xp: number;
  level: number;
  streak: number;
  isProActive: boolean;
}

export interface SearchEntry {
  title: string;
  href: string;
  kind: "course" | "lesson";
  language: string;
}

const NAV = [
  { href: "/dashboard", label: "Tableau de bord", icon: IconLayoutDashboard },
  { href: "/courses", label: "Parcours & Cours", icon: IconSchool },
  { href: "/practice", label: "Pratique & Défis", icon: IconTarget },
  { href: "/builds", label: "Projets (Builds)", icon: IconRocket },
  { href: "/leaderboard", label: "Classement XP", icon: IconTrophy },
  { href: "/certificates", label: "Mes Certificats", icon: IconCertificate },
];

/** Titre de page + fil d'Ariane déduits du chemin actif. */
function usePageMeta(searchIndex: SearchEntry[]) {
  const pathname = usePathname();
  return useMemo(() => {
    const segments = pathname.split("/").filter(Boolean);
    const root = `/${segments[0] ?? ""}`;
    const nav = NAV.find(n => n.href === root);
    let title = nav?.label ?? "NERUVO";
    const crumbs: { label: string; href?: string }[] = [];
    if (nav) crumbs.push({ label: nav.label });
    if (segments.length > 1) {
      const sub = decodeURIComponent(segments[1]);
      const course = searchIndex.find(e => e.href === `/${segments[0]}/${segments[1]}` || e.href.endsWith(`/${sub}`) && e.kind === "course");
      const label = course?.title ?? sub;
      if (segments[0] === "courses" && segments[1]) {
        title = course?.title ?? title;
        crumbs.push({ label, href: undefined });
      } else if (segments[0] === "builds" && segments[1] && segments.length === 2) {
        title = "Projet guidé";
        crumbs.push({ label: "Projets (Builds)", href: "/builds" }, { label });
      } else {
        crumbs.push({ label });
      }
    }
    return { title, crumbs };
  }, [pathname, searchIndex]);
}

export function AppShell({ user, searchIndex, children }: { user: ShellUser; searchIndex: SearchEntry[]; children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const router = useRouter();
  const pathname = usePathname();
  const { title, crumbs } = usePageMeta(searchIndex);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    return searchIndex.filter(e => e.title.toLowerCase().includes(q)).slice(0, 6);
  }, [query, searchIndex]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const sidebar = (
    <div className="flex h-full flex-col">
      {/* Logo NERUVO */}
      <div className="flex h-16 shrink-0 items-center border-b border-slate-200 px-5 dark:border-slate-800">
        <Link href="/dashboard" className="inline-flex items-center" aria-label="NERUVO">
          <Image src="/images/logo-light.png" alt="NERUVO" width={124} height={(124 * 152) / 512} priority className="block dark:hidden" />
          <Image src="/images/logo-dark.png" alt="NERUVO" width={124} height={(124 * 152) / 512} priority className="hidden dark:block" />
        </Link>
        <button onClick={() => setMobileOpen(false)} className="ml-auto rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden dark:hover:bg-[#1E293B]" aria-label="Fermer le menu">
          <IconX size={18} />
        </button>
      </div>

      {/* Menu principal */}
      <nav className="min-h-0 flex-1 overflow-y-auto px-3 py-4">
        <p className="px-2 pb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Menu principal</p>
        <ul className="space-y-1">
          {NAV.map(item => {
            const active = item.href === "/dashboard" ? pathname === "/dashboard" : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors",
                    active
                      ? "bg-primary text-white dark:bg-accent dark:text-[#0A1D56]"
                      : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-[#111827]"
                  )}
                >
                  <item.icon size={19} stroke={1.9} />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Section inférieure : carte Pro + paramètres + déconnexion */}
      <div className="shrink-0 space-y-3 border-t border-slate-200 px-3 py-4 dark:border-slate-800">
        {!user.isProActive && (
          <Link href="/pricing" onClick={() => setMobileOpen(false)}
            className="block rounded-xl border-2 border-accent bg-accent-soft p-3.5 transition-colors hover:border-accent-hover dark:bg-[#161F33]">
            <p className="flex items-center gap-1.5 text-sm font-extrabold text-primary dark:text-accent">
              <IconCrown size={16} className="text-accent" /> NERUVO Pro
            </p>
            <p className="mt-1 text-[11.5px] leading-4 text-slate-600 dark:text-slate-400">
              Tous les chapitres, Mentor illimité, certificats prioritaires.
            </p>
            <span className="mt-2.5 inline-flex w-full items-center justify-center rounded-lg border-2 border-accent bg-accent px-3 py-1.5 text-xs font-bold text-primary hover:bg-accent-hover">
              Passer Pro — 5 000 FCFA/mois
            </span>
          </Link>
        )}
        {user.isProActive && (
          <div className="flex items-center gap-2.5 rounded-xl border-2 border-accent bg-accent-soft px-3 py-2.5 dark:bg-[#161F33]">
            <IconCrown size={18} className="shrink-0 text-accent" />
            <div className="min-w-0">
              <p className="text-xs font-extrabold text-primary dark:text-accent">Plan Pro actif 👑</p>
              <p className="text-[10.5px] text-slate-600 dark:text-slate-400">Accès illimité</p>
            </div>
          </div>
        )}
        <Link
          href="/settings"
          onClick={() => setMobileOpen(false)}
          className={cn(
            "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors",
            pathname.startsWith("/settings")
              ? "bg-primary text-white dark:bg-accent dark:text-[#0A1D56]"
              : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-[#111827]"
          )}
        >
          <IconSettings size={19} stroke={1.9} /> Paramètres
        </Link>
        <button
          onClick={() => void logout()}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-semantic-error transition-colors hover:bg-red-50 dark:hover:bg-[#1E293B]"
        >
          <IconLogout size={19} stroke={1.9} /> Déconnexion
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F4F6FA] dark:bg-[#090D16]">
      {/* Sidebar desktop (fixe, w-64) */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-slate-200 bg-white lg:flex lg:flex-col dark:border-slate-800 dark:bg-[#0B1120]">
        {sidebar}
      </aside>

      {/* Sidebar mobile (overlay) */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-slate-950/60" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-64 flex-col border-r border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-[#0B1120]">
            {sidebar}
          </aside>
        </div>
      )}

      {/* Colonne principale */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        {/* Topbar h-16 */}
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6 dark:border-slate-800 dark:bg-[#0B1120]/95">
          <button onClick={() => setMobileOpen(true)} className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 lg:hidden dark:text-slate-300 dark:hover:bg-[#1E293B]" aria-label="Ouvrir le menu">
            <IconMenu size={20} />
          </button>

          {/* Titre + fil d'Ariane */}
          <div className="min-w-0">
            <h1 className="truncate text-[15px] font-extrabold leading-tight text-slate-900 dark:text-white">{title}</h1>
            <nav className="hidden items-center gap-1 text-[11px] font-medium text-slate-500 sm:flex dark:text-slate-400">
              <Link href="/dashboard" className="hover:text-primary dark:hover:text-accent">NERUVO</Link>
              {crumbs.map((c, i) => (
                <span key={i} className="flex items-center gap-1">
                  <IconChevronRight size={11} />
                  {c.href ? <Link href={c.href} className="hover:text-primary dark:hover:text-accent">{c.label}</Link> : <span className="truncate">{c.label}</span>}
                </span>
              ))}
            </nav>
          </div>

          {/* Recherche rapide */}
          <div className="relative ml-auto hidden w-56 md:block xl:w-72">
            <IconSearch size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={e => {
                if (e.key === "Enter" && results[0]) {
                  router.push(results[0].href);
                  setQuery("");
                }
                if (e.key === "Escape") setQuery("");
              }}
              placeholder="Rechercher un cours, une leçon…"
              className="w-full rounded-xl border-2 border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-accent focus:outline-none dark:border-slate-700 dark:bg-[#111827] dark:text-white dark:placeholder:text-slate-500"
            />
            {results.length > 0 && (
              <div className="absolute left-0 right-0 top-full z-40 mt-1.5 overflow-hidden rounded-xl border-2 border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-[#111827]">
                {results.map(r => (
                  <Link
                    key={r.href}
                    href={r.href}
                    onClick={() => setQuery("")}
                    className="flex items-center justify-between gap-2 px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-[#1E293B]"
                  >
                    <span className="truncate">{r.title}</span>
                    <span className="shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-slate-500 dark:bg-[#1E293B] dark:text-slate-400">
                      {r.kind === "course" ? "cours" : "leçon"}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Streak + XP */}
          <span className="hidden items-center gap-1.5 rounded-xl border-2 border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800 sm:flex dark:border-slate-700 dark:bg-[#161F33] dark:text-slate-200" title="Série de jours consécutifs">
            <IconFlame size={15} className="text-accent" /> {user.streak}j
          </span>
          <span className="hidden items-center gap-1.5 rounded-xl border-2 border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800 sm:flex dark:border-slate-700 dark:bg-[#161F33] dark:text-slate-200" title="XP total">
            <IconBolt size={15} className="text-accent" /> {user.xp} XP
          </span>

          <ThemeToggle className="h-9 w-9" />
          <UserMenu session={user} />
        </header>

        {/* Contenu */}
        <main className="min-h-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
