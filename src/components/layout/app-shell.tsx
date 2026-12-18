"use client";

// ============================================================
// NERUVO — App Shell style Finexy : sidebar fixe (w-64) + tiroir
// mobile animé (z-50, fond semi-transparent) + topbar h-16
// équilibrée en 3 zones :
//   · gauche  : menu hamburger (lg:hidden) + titre dynamique et
//     fil d'Ariane discret (sm+)
//   · centre  : recherche rapide (md+) ouvrant la modale ⌘K / Ctrl+K
//   · droite  : recherche mobile (md:hidden) + pilules Streak & XP
//     + bascule thème + menu avatar utilisateur
// Charte flat #0A1D56 / #FFA500, zéro dégradé, icônes Papicons
// (@getpapillon/papicons) exclusivement.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import {
  IconLayoutDashboard,
  IconSchool,
  IconTarget,
  IconRocket,
  IconTrophy,
  IconCertificate,
  IconSettings,
  IconLogout,
  IconSearch,
  IconFlame,
  IconBolt,
  IconMenu,
  IconCrown,
  IconChevronRight,
} from "@/lib/icons";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { ThemeToggle } from "./theme-toggle";
import { UserMenu } from "./user-menu";
import { SearchModal } from "./search-modal";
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
  kind: "course" | "lesson" | "page";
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
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [modKey, setModKey] = useState("Ctrl");
  const router = useRouter();
  const pathname = usePathname();
  const { title, crumbs } = usePageMeta(searchIndex);

  // Raccourci clavier ⌘K (macOS) / Ctrl+K (Windows, Linux) — bascule la modale.
  useEffect(() => {
    setModKey(/Mac|iPhone|iPad/i.test(navigator.userAgent) ? "⌘K" : "Ctrl+K");
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(o => !o);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Ferme le tiroir à chaque navigation + via Échap.
  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);
  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  // Verrouille le scroll du corps tant qu'une surcouche est ouverte.
  useEffect(() => {
    document.body.style.overflow = drawerOpen || searchOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen, searchOpen]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const sidebar = (
    <div className="flex h-full flex-col">
      {/* Logo NERUVO */}
      <div className="flex h-16 shrink-0 items-center border-b border-slate-200 px-5 dark:border-slate-800">
        <Link href="/dashboard" onClick={() => setDrawerOpen(false)} className="inline-flex items-center" aria-label="NERUVO">
          {/* eslint-disable @next/next/no-img-element */}
          <img src="/images/logo-light.png" alt="NERUVO" width={124} height={32} className="block dark:hidden" />
          <img src="/images/logo-dark.png" alt="NERUVO" width={124} height={32} className="hidden dark:block" />
        </Link>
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
                  onClick={() => setDrawerOpen(false)}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors",
                    active
                      ? "bg-primary text-white dark:bg-accent dark:text-[#0A1D56]"
                      : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-[#111827]"
                  )}
                >
                  <item.icon size={19} />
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
          <Link href="/pricing" onClick={() => setDrawerOpen(false)}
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
          onClick={() => setDrawerOpen(false)}
          className={cn(
            "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors",
            pathname.startsWith("/settings")
              ? "bg-primary text-white dark:bg-accent dark:text-[#0A1D56]"
              : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-[#111827]"
          )}
        >
          <IconSettings size={19} /> Paramètres
        </Link>
        <button
          onClick={() => void logout()}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-semantic-error transition-colors hover:bg-red-50 dark:hover:bg-[#1E293B]"
        >
          <IconLogout size={19} /> Déconnexion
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

      {/* Tiroir mobile — fond semi-transparent, toujours monté pour une
          transition fluide (translate-x) ; inert quand il est fermé. */}
      <div
        className={cn(
          "fixed inset-0 z-50 bg-slate-950/60 transition-opacity duration-300 lg:hidden",
          drawerOpen ? "opacity-100" : "pointer-events-none opacity-0"
        )}
        onClick={() => setDrawerOpen(false)}
        aria-hidden="true"
      />
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-300 ease-in-out dark:border-slate-800 dark:bg-[#0B1120] lg:hidden",
          drawerOpen ? "translate-x-0 shadow-xl" : "-translate-x-full"
        )}
        aria-hidden={!drawerOpen}
        inert={!drawerOpen}
      >
        {sidebar}
      </aside>

      {/* Modale de recherche rapide (⌘K / Ctrl+K) */}
      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} searchIndex={searchIndex} />

      {/* Colonne principale */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        {/* Topbar h-16 en 3 zones équilibrées */}
        <header className="sticky top-0 z-30 h-16 w-full shrink-0 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-[#0B1120]/95">
          {/* Conteneur interne pleine largeur : aucune contrainte max-w-* */}
          <div className="flex h-full w-full items-center justify-between gap-3 px-4 sm:px-6">
            {/* — Gauche : menu mobile + titre dynamique + fil d'Ariane — */}
            <div className="flex min-w-0 items-center gap-1.5 sm:gap-2.5">
              <button
                onClick={() => setDrawerOpen(true)}
                className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 lg:hidden dark:text-slate-300 dark:hover:bg-[#1E293B]"
                aria-label="Ouvrir le menu"
                aria-expanded={drawerOpen}
              >
                <IconMenu size={20} />
              </button>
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
            </div>

            {/* — Centre : recherche rapide (desktop) — */}
            <button
              onClick={() => setSearchOpen(true)}
              className="hidden h-9 w-full max-w-md items-center gap-2 rounded-xl border-2 border-line-light bg-slate-50 px-3 text-sm font-medium text-slate-400 transition-colors hover:border-accent hover:text-slate-600 md:flex md:flex-1 dark:border-line-dark dark:bg-[#111827] dark:hover:text-slate-300"
              aria-label="Ouvrir la recherche rapide"
            >
              <IconSearch size={15} className="shrink-0" />
              <span className="truncate">Rechercher un cours, un projet ou un défi…</span>
              <kbd className="ml-auto shrink-0 rounded-md border border-line-light bg-white px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-500 dark:border-line-dark dark:bg-[#1E293B] dark:text-slate-400">
                {modKey}
              </kbd>
            </button>

            {/* — Droite : recherche mobile + Streak + XP + thème + avatar — */}
            <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
              <button
                onClick={() => setSearchOpen(true)}
                className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 md:hidden dark:text-slate-300 dark:hover:bg-[#1E293B]"
                aria-label="Rechercher"
              >
                <IconSearch size={19} />
              </button>

              <span
                className="hidden items-center gap-1.5 rounded-xl border-2 border-line-light bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800 sm:flex dark:border-line-dark dark:bg-[#161F33] dark:text-slate-200"
                title={`Série de ${user.streak} jour${user.streak > 1 ? "s" : ""} consécutifs`}
              >
                <IconFlame size={15} className="text-accent" /> {user.streak}j
              </span>
              <span
                className="hidden items-center gap-1.5 rounded-xl border-2 border-primary bg-primary px-2.5 py-1.5 text-xs font-bold text-accent sm:flex dark:border-primary"
                title={`${user.xp} XP au total`}
              >
                <IconBolt size={15} /> {user.xp} XP
              </span>

              <ThemeToggle className="h-9 w-9" />
              <UserMenu session={user} />
            </div>
          </div>
        </header>

        {/* Contenu */}
        <main className="min-h-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
