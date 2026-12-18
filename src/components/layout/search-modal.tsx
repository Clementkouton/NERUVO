"use client";

// ============================================================
// NERUVO — Modale de recherche instantanée (⌘K / Ctrl+K).
// Filtre le catalogue (cours + leçons) et les pages de l'app en
// temps réel. Navigation clavier ↑/↓/Entrée, fermeture Échap ou
// clic sur le fond. Charte flat #0A1D56 / #FFA500, zéro dégradé,
// icônes Papicons (@getpapillon/papicons) exclusivement.
// ============================================================
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { IconSearch, IconX, IconSchool, IconBook, IconLayoutDashboard } from "@/lib/icons";
import { cn } from "@/lib/utils";
import type { SearchEntry } from "./app-shell";

/** Pages de l'app proposées quand la requête est vide ou trop courte. */
const QUICK_PAGES: SearchEntry[] = [
  { title: "Tableau de bord", href: "/dashboard", kind: "page", language: "—" },
  { title: "Parcours & Cours", href: "/courses", kind: "page", language: "—" },
  { title: "Pratique & Défis", href: "/practice", kind: "page", language: "—" },
  { title: "Packs d'Entraînement", href: "/practice/packs", kind: "page", language: "—" },
  { title: "Projets guidés (Builds)", href: "/builds", kind: "page", language: "—" },
  { title: "Classement XP", href: "/leaderboard", kind: "page", language: "—" },
  { title: "Mes Certificats", href: "/certificates", kind: "page", language: "—" },
  { title: "Communauté", href: "/community", kind: "page", language: "—" },
  { title: "Vitrine de projets", href: "/community/showcase", kind: "page", language: "—" },
  { title: "Défi mensuel", href: "/community/monthly-challenge", kind: "page", language: "—" },
  { title: "Abonnement Pro", href: "/pricing", kind: "page", language: "—" },
  { title: "Paramètres", href: "/settings", kind: "page", language: "—" },
];

const KIND_LABEL: Record<SearchEntry["kind"], string> = {
  course: "Cours",
  lesson: "Leçon",
  page: "Page",
};

function KindIcon({ kind }: { kind: SearchEntry["kind"] }) {
  const Ico = kind === "course" ? IconSchool : kind === "lesson" ? IconBook : IconLayoutDashboard;
  return <Ico size={16} className="shrink-0 text-slate-400 dark:text-slate-500" />;
}

export function SearchModal({ open, onClose, searchIndex }: { open: boolean; onClose: () => void; searchIndex: SearchEntry[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const catalog = useMemo(() => [...QUICK_PAGES, ...searchIndex], [searchIndex]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return QUICK_PAGES; // suggestions par défaut
    return catalog.filter(e => e.title.toLowerCase().includes(q)).slice(0, 9);
  }, [query, catalog]);

  // À l'ouverture : requête vierge, champ focalisé.
  useEffect(() => {
    if (!open) return;
    setQuery("");
    setActive(0);
    const t = setTimeout(() => inputRef.current?.focus(), 30);
    return () => clearTimeout(t);
  }, [open]);

  // Échap global + maintien du focus clavier fiable.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // Garde l'entrée active visible dans la liste.
  useEffect(() => {
    listRef.current?.querySelector(`[data-idx="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  function go(entry: SearchEntry) {
    onClose();
    router.push(entry.href);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive(a => Math.min(a + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive(a => Math.max(a - 1, 0));
    } else if (e.key === "Enter" && results[active]) {
      e.preventDefault();
      go(results[active]);
    }
  }

  return (
    <div
      className={cn(
        "fixed inset-0 z-50 flex items-start justify-center px-4 pt-[10vh] transition-opacity duration-200",
        open ? "opacity-100" : "pointer-events-none opacity-0"
      )}
      aria-hidden={!open}
    >
      {/* Fond semi-transparent */}
      <div className="absolute inset-0 bg-slate-950/60" onClick={onClose} />

      <div
        className={cn(
          "relative w-full max-w-xl overflow-hidden rounded-2xl border-2 border-line-light bg-white shadow-xl transition-transform duration-200 dark:border-line-dark dark:bg-[#111827]",
          open ? "translate-y-0 scale-100" : "-translate-y-3 scale-[0.98]"
        )}
        role="dialog"
        aria-modal="true"
        aria-label="Recherche rapide"
      >
        {/* Champ de recherche */}
        <div className="flex items-center gap-2.5 border-b-2 border-line-light px-4 py-3 dark:border-line-dark">
          <IconSearch size={18} className="shrink-0 text-accent" />
          <input
            ref={inputRef}
            value={query}
            onChange={e => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
            placeholder="Rechercher un cours, un projet ou un défi…"
            className="w-full bg-transparent text-[15px] font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-white dark:placeholder:text-slate-500"
            aria-label="Rechercher un cours, un projet ou un défi"
          />
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-[#1E293B] dark:hover:text-slate-200"
            aria-label="Fermer la recherche"
          >
            <IconX size={16} />
          </button>
        </div>

        {/* Résultats instantanés */}
        <div ref={listRef} className="max-h-[46vh] overflow-y-auto p-2">
          {results.length === 0 ? (
            <p className="px-3 py-8 text-center text-sm font-medium text-slate-500 dark:text-slate-400">
              Aucun résultat pour « <span className="font-bold">{query.trim()}</span> »
            </p>
          ) : (
            <ul>
              {results.map((r, i) => (
                <li key={r.href}>
                  <button
                    data-idx={i}
                    onClick={() => go(r)}
                    onMouseEnter={() => setActive(i)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors",
                      i === active
                        ? "bg-primary text-white dark:bg-accent dark:text-[#0A1D56]"
                        : "text-slate-800 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-[#1E293B]"
                    )}
                  >
                    <KindIcon kind={r.kind} />
                    <span className="min-w-0 flex-1 truncate text-sm font-semibold">{r.title}</span>
                    <span
                      className={cn(
                        "shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase",
                        i === active
                          ? "bg-white/15 text-current"
                          : "bg-slate-100 text-slate-500 dark:bg-[#1E293B] dark:text-slate-400"
                      )}
                    >
                      {KIND_LABEL[r.kind]}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Aide clavier */}
        <div className="flex items-center gap-4 border-t-2 border-line-light px-4 py-2.5 text-[11px] font-medium text-slate-400 dark:border-line-dark dark:text-slate-500">
          <span><kbd className="rounded border border-line-light bg-slate-50 px-1 font-mono dark:border-line-dark dark:bg-[#1E293B]">↑</kbd> <kbd className="rounded border border-line-light bg-slate-50 px-1 font-mono dark:border-line-dark dark:bg-[#1E293B]">↓</kbd> naviguer</span>
          <span><kbd className="rounded border border-line-light bg-slate-50 px-1 font-mono dark:border-line-dark dark:bg-[#1E293B]">↵</kbd> ouvrir</span>
          <span><kbd className="rounded border border-line-light bg-slate-50 px-1 font-mono dark:border-line-dark dark:bg-[#1E293B]">Échap</kbd> fermer</span>
        </div>
      </div>
    </div>
  );
}
