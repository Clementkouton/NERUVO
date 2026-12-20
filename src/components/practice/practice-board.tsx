"use client";

// ============================================================
// PratiqueBoard — mini-défis quotidiens filtrables par langage
// et par difficulté. La réponse est vérifiée côté client pour un
// feedback instantané, puis re-vérifiée côté serveur
// (/api/bonus/complete) avant de créditer les +5 XP bonus.
// Idempotent : un défi = une récompense.
// ============================================================
import { useMemo, useState } from "react";
import {
  IconTarget,
  IconBolt,
  IconCircleCheck,
  IconArrowRight,
  IconPlayerPlay,
  IconFilter,
} from "@/lib/icons";
import {
  PRACTICE_DIFFICULTIES,
  PRACTICE_EXERCISES,
  PRACTICE_LANGUAGES,
  type PracticeDifficulty,
  type PracticeExercise,
  type PracticeLanguage,
} from "@/data/practice";
import { checkPractice } from "@/lib/practice-check";

import { cn } from "@/lib/utils";

interface Props {
  /** Défis déjà récompensés ( BonusCompletion kind="practice" ). */
  doneSlugs: string[];
  /** Sous-ensemble d'exercices à afficher (ex. un pack /practice/packs).
   *  Absent → catalogue complet avec filtres par langage et difficulté. */
  exercises?: PracticeExercise[];
  /** Masquer les filtres (mode pack). */
  showFilter?: boolean;
}

/** Chip de difficulté : aplats unis francs, texte contrasté, aucun dégradé. */
const DIFFICULTY_CHIP: Record<PracticeDifficulty, string> = {
  Facile: "bg-[#16A34A] text-white dark:bg-[#15803D] dark:text-white",
  Moyen: "bg-[#FFA500] text-[#0A1D56] dark:bg-[#FFA500] dark:text-[#0A1D56]",
  Difficile: "bg-[#DC2626] text-white dark:bg-[#B91C1C] dark:text-white",
};

export function PracticeBoard({ doneSlugs, exercises, showFilter = true }: Props) {
  const [filter, setFilter] = useState<PracticeLanguage | "Tous">("Tous");
  const [difficulty, setDifficulty] = useState<PracticeDifficulty | "Tous">("Tous");
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [results, setResults] = useState<Record<string, boolean[]>>({});
  const [sentSlugs, setSentSlugs] = useState<Set<string>>(new Set(doneSlugs));
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);

  const source = exercises ?? PRACTICE_EXERCISES;
  const filtered = useMemo(
    () =>
      source.filter(
        e =>
          (filter === "Tous" || e.language === filter) &&
          (difficulty === "Tous" || e.difficulty === difficulty)
      ),
    [filter, difficulty, source]
  );

  function openExercise(ex: PracticeExercise) {
    setOpenSlug(ex.slug);
    setError(null);
    setFlash(null);
    setAnswers(prev => (prev[ex.slug] == null ? { ...prev, [ex.slug]: ex.starter } : prev));
  }

  function verify(ex: PracticeExercise) {
    const answer = answers[ex.slug] ?? "";
    const res = checkPractice(ex, answer);
    setResults(r => ({ ...r, [ex.slug]: res }));
    if (res.every(Boolean)) void award(ex, answer);
    else setError("Certains critères ne sont pas satisfaits — corrige puis revérifie.");
  }

  async function award(ex: PracticeExercise, answer: string) {
    setBusy(ex.slug);
    setError(null);
    try {
      const res = await fetch("/api/bonus/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "practice", refSlug: ex.slug, answer }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "XP non crédités — réessaie.");
        return;
      }
      setSentSlugs(s => new Set(s).add(ex.slug));
      setFlash(data.already ? `Défi déjà récompensé — 0 XP supplémentaire.` : `Bravo ! +${data.xpGained} XP bonus encaissés.`);
    } catch {
      setError("Réseau indisponible — XP non crédités.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div>
      {/* Filtres par langage et par difficulté */}
      {showFilter && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {(["Tous", ...PRACTICE_LANGUAGES] as const).map(lang => (
              <button
                key={lang}
                onClick={() => setFilter(lang)}
                className={cn(
                  "rounded-xl border-2 px-3.5 py-1.5 text-sm font-bold transition-colors",
                  filter === lang
                    ? "border-primary bg-primary text-white dark:border-accent dark:bg-accent dark:text-[#0A1D56]"
                    : "border-slate-200 bg-white text-slate-700 hover:border-accent dark:border-slate-700 dark:bg-[#111827] dark:text-slate-300"
                )}
              >
                {lang}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-400 dark:text-slate-500">
              <IconFilter size={14} /> Difficulté
            </span>
            {(["Tous", ...PRACTICE_DIFFICULTIES] as const).map(diff => (
              <button
                key={diff}
                onClick={() => setDifficulty(diff)}
                className={cn(
                  "rounded-xl border-2 px-3.5 py-1.5 text-sm font-bold transition-colors",
                  difficulty === diff
                    ? "border-primary bg-primary text-white dark:border-accent dark:bg-accent dark:text-[#0A1D56]"
                    : "border-slate-200 bg-white text-slate-700 hover:border-accent dark:border-slate-700 dark:bg-[#111827] dark:text-slate-300"
                )}
              >
                {diff}
              </button>
            ))}
          </div>
        </div>
      )}

      {flash && (
        <p className="mt-4 rounded-xl border-2 border-semantic-success bg-green-50 px-4 py-2.5 text-sm font-bold text-semantic-success dark:bg-green-950/50">
          {flash}
        </p>
      )}
      {error && (
        <p className="mt-4 rounded-xl border-2 border-semantic-error bg-red-50 px-4 py-2.5 text-sm font-semibold text-semantic-error dark:bg-red-950/40">
          {error}
        </p>
      )}

      {/* Cartes de défis */}
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {filtered.map(ex => {
          const done = sentSlugs.has(ex.slug);
          const open = openSlug === ex.slug;
          const res = results[ex.slug];
          return (
            <article
              key={ex.slug}
              className={cn(
                "rounded-xl border-2 bg-white p-5 transition-colors dark:bg-[#111827]",
                done
                  ? "border-semantic-success/60"
                  : "border-[#DCE2EC] hover:border-accent dark:border-[#1E293B]"
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-white dark:bg-accent dark:text-[#0A1D56]">
                  <IconTarget size={19} />
                </span>
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "rounded-lg px-2 py-1 text-[10.5px] font-bold uppercase",
                      DIFFICULTY_CHIP[ex.difficulty]
                    )}
                  >
                    {ex.difficulty}
                  </span>
                  <span className="rounded-lg bg-slate-100 px-2 py-1 text-[10.5px] font-bold uppercase text-slate-600 dark:bg-[#1E293B] dark:text-slate-300">
                    {ex.language}
                  </span>
                  {done ? (
                    <span className="flex items-center gap-1 rounded-lg bg-green-50 px-2 py-1 text-[10.5px] font-bold text-semantic-success dark:bg-green-950">
                      <IconCircleCheck size={12} /> +{ex.xp} XP
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 rounded-lg border-2 border-accent bg-accent-soft px-2 py-1 text-[10.5px] font-bold text-primary dark:bg-[#161F33] dark:text-accent">
                      <IconBolt size={12} /> +{ex.xp} XP
                    </span>
                  )}
                </div>
              </div>
              <h3 className="mt-3 text-base font-extrabold text-slate-900 dark:text-white">{ex.title}</h3>
              <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">{ex.prompt}</p>

              {!open && (
                <button
                  onClick={() => openExercise(ex)}
                  className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline dark:text-accent"
                >
                  {done ? "Rejouer" : "Résoudre ce défi"} <IconArrowRight size={14} />
                </button>
              )}

              {open && (
                <div className="mt-3">
                  <p className="rounded-xl border-2 border-accent bg-accent-soft p-3 text-xs leading-5 font-medium text-primary dark:bg-primary-900 dark:text-ink-on-dark">
                    {ex.detail}
                  </p>
                  <textarea
                    value={answers[ex.slug] ?? ""}
                    onChange={e => setAnswers(a => ({ ...a, [ex.slug]: e.target.value }))}
                    rows={5}
                    spellCheck={false}
                    className="mt-2 w-full rounded-xl border-2 border-slate-300 bg-slate-50 p-3 font-mono text-[13px] leading-6 text-slate-900 focus:border-accent focus:outline-none dark:border-slate-700 dark:bg-[#0B1120] dark:text-slate-100"
                  />
                  {res && (
                    <ul className="mt-2 space-y-1">
                      {ex.checks.map((c, i) => (
                        <li key={i} className={cn("flex items-center gap-1.5 text-xs font-semibold", res[i] ? "text-semantic-success" : "text-semantic-error")}>
                          <span className="font-bold">{res[i] ? "✓" : "✗"}</span> {c}
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="mt-3 flex items-center gap-2">
                    <button
                      onClick={() => verify(ex)}
                      disabled={busy === ex.slug}
                      className="inline-flex items-center gap-1.5 rounded-xl border-2 border-accent bg-accent px-3.5 py-2 text-sm font-bold text-primary hover:bg-accent-hover disabled:opacity-50 dark:text-[#0A1D56]"
                    >
                      <IconPlayerPlay size={14} /> {busy === ex.slug ? "Vérification…" : "Vérifier & encaisser"}
                    </button>
                    <button
                      onClick={() => { setOpenSlug(null); setError(null); }}
                      className="rounded-xl px-3 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-[#1E293B]"
                    >
                      Fermer
                    </button>
                    {done && (
                      <span className="ml-auto flex items-center gap-1 text-xs font-bold text-semantic-success">
                        <IconCircleCheck size={13} /> Récompensé
                      </span>
                    )}
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <p className="mt-6 rounded-xl border-2 border-dashed border-slate-200 p-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
          Aucun défi ne correspond à ces filtres pour le moment.
        </p>
      )}
    </div>
  );
}
