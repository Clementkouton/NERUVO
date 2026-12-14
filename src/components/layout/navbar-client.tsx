"use client";

// ============================================================
// NERUVO — Navbar façon Codédex : méga-menus déroulants.
// Ouverture au survol ET au clic, fermeture par clic extérieur /
// Échap / navigation, palette de recherche ⌘K, accordéon mobile.
// Charte FLAT strict : aplats unis #0A1D56 / #FFA500, zéro dégradé,
// icônes Tabler exclusivement.
// ============================================================
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  IconChevronDown, IconMenu2, IconX, IconSearch, IconArrowRight,
  IconTarget, IconStack2, IconMessages, IconTrophy, IconPresentation,
  IconCalendarMonth, IconFlame, IconBook,
} from "@tabler/icons-react";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { CourseIcon } from "@/lib/icons";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  LEARN_FEATURED, LEARN_COLUMNS, PRACTICE_ITEMS, COMMUNITY_ITEMS, SEARCH_INDEX,
  type CommunityIcon,
} from "@/data/nav-data";

type MenuKey = "apprendre" | "pratiquer" | "communaute";

const COMMUNITY_ICONS: Record<CommunityIcon, ComponentType> = {
  messages: IconMessages,
  trophy: IconTrophy,
  presentation: IconPresentation,
  calendar: IconCalendarMonth,
  flame: IconFlame,
  book: IconBook,
};

type ComponentType = React.ComponentType<{ size?: number; stroke?: number; className?: string }>;

const PRACTICE_ICONS: Record<string, ComponentType> = { target: IconTarget, layers: IconStack2 };

/** Badge jaune unie « PRO » (parcours réservés aux abonnés). */
function ProBadge() {
  return (
    <span className="ml-1.5 inline-flex shrink-0 rounded-md bg-accent px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-primary">
      PRO
    </span>
  );
}

/* ================= Palette de recherche ⌘K ================= */
function SearchPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery("");
      const t = setTimeout(() => inputRef.current?.focus(), 30);
      return () => clearTimeout(t);
    }
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SEARCH_INDEX.slice(0, 8);
    return SEARCH_INDEX.filter(i => i.label.toLowerCase().includes(q)).slice(0, 10);
  }, [query]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60]">
      <div className="absolute inset-0 bg-slate-950/60" onClick={onClose} />
      <div
        className="absolute left-1/2 top-24 w-[min(34rem,calc(100vw-2rem))] -translate-x-1/2 overflow-hidden rounded-2xl border-2 border-line-light bg-surface-light dark:border-line-dark dark:bg-surface-dark-subtle"
        role="dialog"
        aria-label="Recherche rapide"
      >
        <div className="flex items-center gap-2 border-b-2 border-line-light px-4 dark:border-line-dark">
          <IconSearch size={17} className="shrink-0 text-ink-muted" />
          <input
            ref={inputRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => {
              if (e.key === "Escape") onClose();
              if (e.key === "Enter" && results[0]) {
                onClose();
                window.location.href = results[0].href;
              }
            }}
            placeholder="Rechercher un parcours, une page…"
            className="w-full bg-transparent py-3.5 text-sm font-semibold text-ink-dark outline-none placeholder:text-ink-muted dark:text-ink-on-dark"
          />
          <kbd className="hidden rounded-md border-2 border-line-light bg-surface-subtle px-1.5 py-0.5 text-[10px] font-bold text-ink-muted sm:block dark:border-line-dark dark:bg-surface-dark">
            Échap
          </kbd>
        </div>
        <ul className="max-h-80 overflow-y-auto p-2">
          {results.length === 0 && (
            <li className="px-3 py-6 text-center text-sm font-semibold text-ink-muted">Aucun résultat pour « {query} »</li>
          )}
          {results.map(r => (
            <li key={r.kind + r.href + r.label}>
              <Link
                href={r.href}
                onClick={onClose}
                className="flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-ink-dark transition-colors hover:bg-surface-subtle dark:text-ink-on-dark dark:hover:bg-surface-dark"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span className="truncate">{r.label}</span>
                  {r.pro && <ProBadge />}
                </span>
                <span className="shrink-0 rounded-md border-2 border-line-light bg-surface-subtle px-1.5 py-0.5 text-[10px] font-bold uppercase text-ink-muted dark:border-line-dark dark:bg-surface-dark dark:text-ink-dark-muted">
                  {r.kind}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ================= Accordion mobile ================= */
function MobileAccordion({ authed }: { authed: boolean }) {
  const [open, setOpen] = useState<MenuKey | null>(null);

  function toggle(key: MenuKey) {
    setOpen(o => (o === key ? null : key));
  }

  const sectionBtn =
    "flex w-full items-center justify-between rounded-xl px-3 py-3 text-left text-[15px] font-bold text-ink-dark hover:bg-surface-subtle dark:text-ink-on-dark dark:hover:bg-surface-dark-subtle";

  return (
    <nav className="space-y-1 px-3 pb-6 pt-2" aria-label="Navigation mobile">
      {/* — Apprendre — */}
      <div>
        <button onClick={() => toggle("apprendre")} aria-expanded={open === "apprendre"} className={sectionBtn}>
          Apprendre
          <IconChevronDown size={17} className={cn("transition-transform", open === "apprendre" && "rotate-180")} />
        </button>
        {open === "apprendre" && (
          <div className="space-y-4 border-l-2 border-line-light pb-3 pl-4 dark:border-line-dark">
            <Link href="/courses" className="block pt-2 text-sm font-extrabold text-accent hover:underline">
              Tous les parcours →
            </Link>
            {LEARN_COLUMNS.map(col => (
              <div key={col.title}>
                <p className="pb-1.5 text-[11px] font-bold uppercase tracking-wider text-ink-muted">{col.title}</p>
                <ul className="space-y-1">
                  {col.items.map(i => (
                    <li key={col.title + i.slug}>
                      <Link href={`/courses/${i.slug}`} className="flex items-center text-sm font-semibold text-ink-dark dark:text-ink-on-dark">
                        {i.label}
                        {i.pro && <ProBadge />}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* — Pratiquer — */}
      <div>
        <button onClick={() => toggle("pratiquer")} aria-expanded={open === "pratiquer"} className={sectionBtn}>
          Pratiquer
          <IconChevronDown size={17} className={cn("transition-transform", open === "pratiquer" && "rotate-180")} />
        </button>
        {open === "pratiquer" && (
          <ul className="space-y-1 border-l-2 border-line-light pb-3 pl-4 dark:border-line-dark">
            {PRACTICE_ITEMS.map(i => {
              const Icon = PRACTICE_ICONS[i.icon];
              return (
                <li key={i.href}>
                  <Link href={i.href} className="flex items-start gap-2.5 rounded-xl px-2 py-2 hover:bg-surface-subtle dark:hover:bg-surface-dark-subtle">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary dark:bg-primary-900 dark:text-accent">
                      <Icon size={16} />
                    </span>
                    <span>
                      <span className="block text-sm font-bold text-ink-dark dark:text-ink-on-dark">{i.title}</span>
                      <span className="block text-xs text-ink-muted">{i.description}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* — Liens directs — */}
      <Link href="/builds" className={cn(sectionBtn, "justify-start")}>Projets</Link>
      <Link href="/pricing" className={cn(sectionBtn, "justify-start")}>Tarifs</Link>

      {/* — Communauté — */}
      <div>
        <button onClick={() => toggle("communaute")} aria-expanded={open === "communaute"} className={sectionBtn}>
          Communauté
          <IconChevronDown size={17} className={cn("transition-transform", open === "communaute" && "rotate-180")} />
        </button>
        {open === "communaute" && (
          <ul className="space-y-1 border-l-2 border-line-light pb-3 pl-4 dark:border-line-dark">
            {COMMUNITY_ITEMS.map(i => {
              const Icon = COMMUNITY_ICONS[i.icon];
              return (
                <li key={i.href}>
                  <Link href={i.href} className="flex items-start gap-2.5 rounded-xl px-2 py-2 hover:bg-surface-subtle dark:hover:bg-surface-dark-subtle">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary dark:bg-primary-900 dark:text-accent">
                      <Icon size={16} />
                    </span>
                    <span>
                      <span className="block text-sm font-bold text-ink-dark dark:text-ink-on-dark">{i.title}</span>
                      <span className="block text-xs text-ink-muted">{i.description}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {!authed && (
        <div className="flex gap-2 pt-3">
          <Button href="/login" variant="outline" size="sm" className="flex-1">Connexion</Button>
          <Button href="/register" variant="accent" size="sm" className="flex-1">Commencer</Button>
        </div>
      )}
    </nav>
  );
}

/* ================= Navbar client ================= */
export function NavbarClient({ authed }: { authed: boolean }) {
  const [openMenu, setOpenMenu] = useState<MenuKey | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pathname = usePathname();

  // Fermeture sur navigation + clic extérieur + Échap + ⌘K global
  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    function onOutside(e: MouseEvent) {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    }
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
        setOpenMenu(null);
        setMobileOpen(false);
      }
      if (e.key === "Escape") {
        setOpenMenu(null);
        setMobileOpen(false);
        setSearchOpen(false);
      }
    }
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  function scheduleClose() {
    closeTimer.current = setTimeout(() => setOpenMenu(null), 140);
  }
  function cancelClose() {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = null;
  }

  const triggerCls = (key: MenuKey) =>
    cn(
      "relative flex items-center gap-1 rounded-xl px-3.5 py-2 text-[15px] font-bold transition-colors",
      openMenu === key
        ? "bg-primary-50 text-primary dark:bg-primary-900 dark:text-accent"
        : "text-ink-dark hover:bg-surface-subtle dark:text-ink-on-dark dark:hover:bg-surface-dark-subtle"
    );

  const panelCls =
    "absolute left-1/2 top-full z-50 -translate-x-1/2 rounded-2xl border-2 border-line-light bg-surface-light p-5 shadow-lg dark:border-line-dark dark:bg-surface-dark-subtle";

  return (
    <header ref={headerRef} className="sticky top-0 z-50 border-b-2 border-line-light bg-surface-light/95 backdrop-blur dark:border-line-dark dark:bg-surface-dark/95">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Logo transparent, sans cadre */}
        <Logo variant="auto" width={118} />

        {/* ——— Navigation desktop ——— */}
        <div className="hidden items-center gap-0.5 lg:flex" onMouseLeave={scheduleClose}>
          {/* Menu 1 — Apprendre (méga-menu 4 colonnes).
              Wrapper SANS `relative` : le panneau se centre sur le header
              (sticky = ancêtre positionné) et non sous le seul bouton. */}
          <div onMouseEnter={() => { cancelClose(); setOpenMenu("apprendre"); }}>
            <button onClick={() => setOpenMenu(openMenu === "apprendre" ? null : "apprendre")} aria-expanded={openMenu === "apprendre"} aria-haspopup="true" className={triggerCls("apprendre")}>
              Apprendre
              <IconChevronDown size={15} className={cn("transition-transform", openMenu === "apprendre" && "rotate-180")} />
            </button>
            {openMenu === "apprendre" && (
              <div className={cn(panelCls, "w-[min(58rem,calc(100vw-2rem))] grid grid-cols-2 gap-x-6 gap-y-2 md:grid-cols-[1.15fr_1fr_1fr_1fr]")}>
                {/* Colonne 1 — Recommandés */}
                <div className="col-span-2 md:col-span-1">
                  <p className="px-1 pb-2 text-[11px] font-bold uppercase tracking-wider text-ink-muted">Recommandés</p>
                  <div className="space-y-2">
                    {LEARN_FEATURED.map(c => (
                      <Link
                        key={c.slug}
                        href={`/courses/${c.slug}`}
                        className="group flex items-start gap-3 rounded-xl border-2 border-line-light bg-surface-subtle p-3 transition-colors hover:border-accent dark:border-line-dark dark:bg-surface-dark dark:hover:border-accent"
                      >
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-white">
                          <CourseIcon name={c.iconName} size={22} />
                        </span>
                        <span className="min-w-0">
                          <span className="flex items-center text-sm font-extrabold text-ink-dark dark:text-ink-on-dark">
                            {c.label}
                            <IconArrowRight size={14} className="ml-1 opacity-0 transition-opacity group-hover:opacity-100" />
                          </span>
                          <span className="mt-0.5 block text-xs leading-4 text-ink-muted">{c.description}</span>
                        </span>
                      </Link>
                    ))}
                  </div>
                  <Link
                    href="/courses"
                    className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border-2 border-accent bg-accent px-4 py-2.5 text-sm font-extrabold text-primary transition-colors hover:bg-accent-hover hover:border-accent-hover"
                  >
                    Tous les parcours <IconArrowRight size={16} />
                  </Link>
                </div>
                {/* Colonnes 2 à 4 */}
                {LEARN_COLUMNS.map(col => (
                  <div key={col.title} className="min-w-0 md:border-l-2 md:border-line-light md:pl-5 dark:md:border-line-dark">
                    <p className="px-1 pb-2 text-[11px] font-bold uppercase tracking-wider text-ink-muted">{col.title}</p>
                    <ul className="space-y-0.5">
                      {col.items.map(i => (
                        <li key={col.title + i.slug}>
                          <Link
                            href={`/courses/${i.slug}`}
                            className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-sm font-semibold text-ink-dark transition-colors hover:bg-surface-subtle hover:text-primary dark:text-ink-on-dark dark:hover:bg-surface-dark dark:hover:text-accent"
                          >
                            <span className="min-w-0 leading-5">{i.label}</span>
                            {i.pro && <ProBadge />}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Menu 2 — Pratiquer (dropdown structuré) */}
          <div className="relative" onMouseEnter={() => { cancelClose(); setOpenMenu("pratiquer"); }}>
            <button onClick={() => setOpenMenu(openMenu === "pratiquer" ? null : "pratiquer")} aria-expanded={openMenu === "pratiquer"} aria-haspopup="true" className={triggerCls("pratiquer")}>
              Pratiquer
              <IconChevronDown size={15} className={cn("transition-transform", openMenu === "pratiquer" && "rotate-180")} />
            </button>
            {openMenu === "pratiquer" && (
              <div className={cn(panelCls, "w-[min(24rem,calc(100vw-2rem))] space-y-1")}>
                {PRACTICE_ITEMS.map(i => {
                  const Icon = PRACTICE_ICONS[i.icon];
                  return (
                    <Link key={i.href} href={i.href} className="flex items-start gap-3 rounded-xl p-3 transition-colors hover:bg-surface-subtle dark:hover:bg-surface-dark">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary dark:bg-primary-900 dark:text-accent">
                        <Icon size={20} />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-extrabold text-ink-dark dark:text-ink-on-dark">{i.title}</span>
                        <span className="mt-0.5 block text-xs leading-4 text-ink-muted">{i.description}</span>
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* Lien 3 — Projets */}
          <Link href="/builds" className={triggerCls("projets" as MenuKey)} onMouseEnter={() => setOpenMenu(null)}>
            Projets
          </Link>

          {/* Menu 4 — Communauté (dropdown) */}
          <div className="relative" onMouseEnter={() => { cancelClose(); setOpenMenu("communaute"); }}>
            <button onClick={() => setOpenMenu(openMenu === "communaute" ? null : "communaute")} aria-expanded={openMenu === "communaute"} aria-haspopup="true" className={triggerCls("communaute")}>
              Communauté
              <IconChevronDown size={15} className={cn("transition-transform", openMenu === "communaute" && "rotate-180")} />
            </button>
            {openMenu === "communaute" && (
              <div className={cn(panelCls, "w-[min(30rem,calc(100vw-2rem))] grid grid-cols-1 gap-1")}>
                {COMMUNITY_ITEMS.map(i => {
                  const Icon = COMMUNITY_ICONS[i.icon];
                  return (
                    <Link key={i.href} href={i.href} className="flex items-start gap-3 rounded-xl p-2.5 transition-colors hover:bg-surface-subtle dark:hover:bg-surface-dark">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary dark:bg-primary-900 dark:text-accent">
                        <Icon size={18} />
                      </span>
                      <span className="min-w-0">
                        <span className="flex items-center text-sm font-extrabold text-ink-dark dark:text-ink-on-dark">{i.title}</span>
                        <span className="mt-0.5 block text-xs leading-4 text-ink-muted">{i.description}</span>
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* Lien 5 — Tarifs */}
          <Link href="/pricing" className={triggerCls("tarifs" as MenuKey)} onMouseEnter={() => setOpenMenu(null)}>
            Tarifs
          </Link>
        </div>

        {/* ——— Actions à droite ——— */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setSearchOpen(true)}
            aria-label="Recherche rapide (Ctrl+K)"
            className="inline-flex h-10 items-center gap-2 rounded-xl border-2 border-line-light bg-surface-light px-2.5 text-ink-muted transition-colors hover:bg-surface-subtle dark:border-line-dark dark:bg-surface-dark-subtle dark:hover:bg-surface-dark"
          >
            <IconSearch size={17} />
            <kbd className="hidden rounded-md border-2 border-line-light bg-surface-subtle px-1.5 py-0.5 text-[10px] font-bold sm:block dark:border-line-dark dark:bg-surface-dark">
              ⌘K
            </kbd>
          </button>
          <ThemeToggle />
          {authed ? (
            <Button href="/dashboard" variant="accent" size="sm" className="hidden sm:inline-flex">
              Mon espace
            </Button>
          ) : (
            <>
              <Button href="/login" variant="ghost" size="sm" className="hidden text-ink-dark hover:bg-surface-subtle sm:inline-flex dark:text-ink-on-dark dark:hover:bg-surface-dark-subtle">
                Connexion
              </Button>
              <Button href="/register" variant="accent" size="sm">
                Commencer
              </Button>
            </>
          )}
          <button
            onClick={() => setMobileOpen(o => !o)}
            aria-label={mobileOpen ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 border-line-light bg-surface-light text-ink-dark transition-colors hover:bg-surface-subtle lg:hidden dark:border-line-dark dark:bg-surface-dark-subtle dark:text-ink-on-dark dark:hover:bg-surface-dark"
          >
            {mobileOpen ? <IconX size={19} /> : <IconMenu2 size={19} />}
          </button>
        </div>
      </nav>

      {/* ——— Accordéon mobile ——— */}
      {mobileOpen && (
        <div className="border-t-2 border-line-light bg-surface-light lg:hidden dark:border-line-dark dark:bg-surface-dark">
          <MobileAccordion authed={authed} />
        </div>
      )}

      {/* ——— Palette ⌘K ——— */}
      <SearchPalette open={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  );
}
