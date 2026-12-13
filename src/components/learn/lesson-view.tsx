"use client";

// ============================================================
// NERUVO — IDE 3 colonnes : consignes | éditeur + moteur | Mentor
// Portage React du prototype : exécution 100 % navigateur,
// validation automatique, indices progressifs, modale de victoire.
// ============================================================
import { useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  IconPlayerPlay, IconCircleCheck, IconBulb, IconRotate, IconEye,
  IconArrowLeft, IconArrowRight, IconBolt, IconFlame, IconTrophy, IconX, IconAward, IconCrown,
} from "@tabler/icons-react";
import catalog from "@/data/catalog.json";
import { Button } from "@/components/ui/button";
import { Chip, ProgressBar } from "@/components/ui/card";
import { CodeEditor } from "./monaco-editor";
import { MentorChat } from "./mentor-chat";
import type { LessonDTO } from "@/types/auth";
import {
  runPython, runJs, runHtmlLive, runSql, makeShell, countInputs,
  type DomResult, type ShellSim,
} from "@/lib/engines";
import { validateRules, type CheckResult, type LessonValidationRules, type ValidationContext } from "@/lib/validate";
import { levelProgress } from "@/lib/xp";
import { cn } from "@/lib/utils";

const MONACO_LANG: Record<string, string> = {
  python: "python", js: "javascript", html: "html", css: "css", p5: "javascript",
  sql: "sql", shell: "shell", git: "shell", static: "plaintext", java: "java", csharp: "csharp", lua: "lua",
};

const SHELL_SEEDS: Record<string, { cwd?: string; files?: Record<string, string>; dirs?: string[] }> = {
  "command-line": {
    files: {
      "/home/awa/notes.txt": "La playlist du codeur :\n1. Bissap Sessions\n2. Sahel Beats",
      "/home/awa/vieux.txt": "(fichier obsolète)",
      "/home/awa/rapport.txt": "Rapport mensuel — v1",
      "/home/awa/.tresor": "Bravo ! Tu as trouvé le trésor NERUVO 🎉 (+50 XP mérités)",
    },
    dirs: ["/home/awa/documents", "/home/awa/vide"],
  },
  git: { cwd: "/home/awa/neruvo-projet", files: {}, dirs: [] },
};

interface VictoryData {
  xpGained: number;
  xp: number;
  level: number;
  levelUp: boolean;
  streak: number;
  newBadges: string[];
  certificateCode?: string | null;
  already: boolean;
}

interface Props {
  lesson: LessonDTO;
  prevHref: string | null;
  nextHref: string | null;
  completed: boolean;
  isPro: boolean;
  userName: string;
  /**
   * Mode projet (builds) : remplace l'envoi à /api/progress par une
   * soumission personnalisée (XP bonus +50 via /api/bonus/complete).
   */
  submitOverride?: (code: string, passed: boolean) => Promise<VictoryData | { error: string }>;
}

export function LessonView({ lesson, prevHref, nextHref, completed, isPro, userName, submitOverride }: Props) {
  const rules = lesson.validationRules as LessonValidationRules;
  const [code, setCode] = useState(lesson.starterCode);
  const [output, setOutput] = useState<{ level: "out" | "err" | "sys"; text: string }[]>([
    { level: "sys", text: `Moteur ${lesson.execEngine} prêt. Écris ton code puis clique « Exécuter ».` },
  ]);
  const [checks, setChecks] = useState<CheckResult[]>([]);
  const [running, setRunning] = useState(false);
  const [hintsShown, setHintsShown] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [isCompleted, setIsCompleted] = useState(completed);
  const [victory, setVictory] = useState<VictoryData | null>(null);
  const [lastError, setLastError] = useState("");
  const previewRef = useRef<HTMLDivElement>(null);
  const shellRef = useRef<ShellSim | null>(null);
  const codeRef = useRef(code);
  codeRef.current = code;
  const sqlDb = useMemo(() => catalog.sqlDb.movies as { name: string; schema: string[] }, []);

  function log(level: "out" | "err" | "sys", text: string) {
    setOutput(o => [...o, { level, text }]);
  }

  function promptInputs(code: string): string[] {
    const n = countInputs(code);
    const inputs: string[] = [];
    for (let i = 0; i < n; i++) {
      const v = window.prompt(`Le code appelle input() (${i + 1}/${n}) — entre la valeur :`, "");
      inputs.push(v ?? "");
    }
    return inputs;
  }

  async function runEngine(validate: boolean): Promise<{ stdout: string; domResults: DomResult[]; passed: boolean } | null> {
    setRunning(true);
    setChecks([]);
    setOutput([{ level: "sys", text: "Exécution en cours…" }]);
    setLastError("");
    const ctx: ValidationContext = {
      stdout: "",
      code,
      domResults: [],
      sqlResult: null,
      canvasResult: null,
      shellHistory: "",
      shellState: null,
      shellObj: null,
    };
    try {
      switch (lesson.execEngine) {
        case "python": {
          const inputs = promptInputs(code);
          log("sys", "Démarrage Pyodide (WebAssembly)…");
          const res = await runPython(code, inputs);
          ctx.stdout = res.stdout;
          res.stdout.split("\n").filter(Boolean).forEach(l => log("out", l));
          if (res.error) { log("err", res.error); setLastError(res.error); }
          break;
        }
        case "js": {
          const res = await runJs(code);
          ctx.stdout = res.stdout;
          res.stdout.split("\n").filter(Boolean).forEach(l => log("out", l));
          if (res.error) { log("err", res.error); setLastError(res.error); }
          break;
        }
        case "html":
        case "css":
        case "p5": {
          log("sys", "Rendu dans une iframe sandboxée…");
          const res = await runHtmlLive(code, rules.dom ?? [], { p5: lesson.execEngine === "p5", canvasMin: rules.canvas?.minPixels });
          ctx.domResults = res.domResults;
          ctx.canvasResult = res.canvasResult;
          const pv = previewRef.current;
          if (pv) {
            pv.innerHTML = "";
            res.iframe.style.cssText = "width:100%;height:280px;border:2px solid #DCE2EC;border-radius:12px;background:#fff;";
            pv.appendChild(res.iframe);
          }
          log("sys", "Aperçu généré ✓ (assertions DOM exécutées dans l'iframe)");
          break;
        }
        case "sql": {
          log("sys", `SQLite WebAssembly — base « ${sqlDb.name} » chargée…`);
          const res = await runSql(code, sqlDb);
          ctx.sqlResult = res;
          if (res.error) { log("err", res.error); setLastError(res.error); }
          else if (res.empty) log("sys", "Requête exécutée — aucun jeu de résultats (UPDATE/INSERT ?).");
          else {
            log("out", (res.columns ?? []).join(" | "));
            (res.rows ?? []).slice(0, 12).forEach(r => log("out", r.map(c => String(c)).join(" | ")));
            log("sys", `${(res.rows ?? []).length} ligne(s) retournée(s)`);
          }
          break;
        }
        case "shell":
        case "git": {
          const seed = SHELL_SEEDS[lesson.courseSlug] ?? SHELL_SEEDS["command-line"];
          if (!shellRef.current) shellRef.current = makeShell(seed);
          const res = shellRef.current.run(code);
          ctx.shellState = res.state;
          ctx.shellHistory = code;
          ctx.shellObj = shellRef.current;
          res.transcript.forEach(l => {
            if (l.cmd != null) log("sys", l.prompt + " " + l.cmd);
            else log(l.err ? "err" : "out", l.text ?? "");
          });
          break;
        }
        default: {
          // static : validation par motifs sur le code (Java, C#, théorie…)
          log("sys", "Validation par analyse statique du code (moteur non exécutable dans le navigateur).");
        }
      }
      if (validate) {
        const results = validateRules(rules, ctx);
        setChecks(results);
        const passed = results.length > 0 && results.every(c => c.ok);
        if (passed) {
          await submitProgress();
        }
        setRunning(false);
        return { stdout: ctx.stdout, domResults: ctx.domResults, passed };
      }
      setRunning(false);
      return null;
    } catch (e) {
      log("err", "Erreur interne du moteur : " + (e instanceof Error ? e.message : String(e)));
      setRunning(false);
      return null;
    }
  }

  async function submitProgress() {
    try {
      if (submitOverride) {
        const res = await submitOverride(code, true);
        if ("error" in res) {
          log("err", res.error);
        } else {
          setIsCompleted(true);
          setVictory(res);
        }
        return;
      }
      const res = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseSlug: lesson.courseSlug, lessonSlug: lesson.slug, code }),
      });
      const data = await res.json();
      if (res.ok) {
        setIsCompleted(true);
        setVictory(data);
      } else {
        log("err", data.error ?? "Sauvegarde impossible");
      }
    } catch {
      log("err", "Réseau indisponible — progression non sauvegardée.");
    }
  }

  const hint = lesson.hints[hintsShown];
  const engineLabel: Record<string, string> = {
    python: "Pyodide (Python WebAssembly)", js: "JavaScript (iframe sandboxée)",
    html: "HTML (iframe sandboxée)", css: "CSS (iframe sandboxée)", p5: "p5.js (iframe sandboxée)",
    sql: "sql.js (SQLite WebAssembly)", shell: "Terminal simulé", git: "Git simulé", static: "Analyse statique",
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col overflow-hidden">
      {/* Barre supérieure */}
      <div className="flex flex-wrap items-center gap-3 border-b-2 border-line-light bg-surface-light px-4 py-2.5 text-slate-900 dark:border-line-dark dark:bg-[#0B1120] dark:text-slate-100">
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-semibold text-ink-muted">
            {lesson.courseTitle} <span className="text-line-dark">›</span> {lesson.chapterTitle}
          </p>
          <h1 className="truncate text-lg font-extrabold">{lesson.title}</h1>
        </div>
        <Chip className="border-accent bg-accent-soft text-primary dark:text-accent">
          <IconBolt size={12} /> {lesson.xpReward} XP
        </Chip>
        {isCompleted && (
          <Chip className="border-semantic-success bg-semantic-success/10 text-semantic-success">
            <IconCircleCheck size={12} /> Terminée
          </Chip>
        )}
        <div className="flex items-center gap-2">
          {prevHref ? <Button href={prevHref} variant="ghost" size="sm"><IconArrowLeft size={16} /> Préc.</Button> : null}
          {nextHref ? <Button href={nextHref} variant="outline" size="sm">Suiv. <IconArrowRight size={16} /></Button> : null}
        </div>
      </div>

      {/* 3 colonnes — min-w-0 sur chaque colonne : sans lui, un mot long
          force la largeur min-content et écrase la colonne de consignes. */}
      <div className="grid min-h-0 flex-1 grid-cols-1 overflow-x-hidden lg:grid-cols-[1fr_1.45fr_0.85fr]">
        {/* Colonne 1 : consignes */}
        <aside className="min-h-0 min-w-0 overflow-y-auto border-b-2 border-line-light bg-surface-light p-5 text-slate-900 dark:border-line-dark dark:bg-[#0B1120] dark:text-slate-100 lg:border-b-0 lg:border-r-2">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-extrabold uppercase tracking-wide text-primary dark:text-accent">
            <IconBulb size={16} /> Consigne
          </h2>
          <div className="rounded-xl border-2 border-accent bg-accent-soft p-4 text-sm leading-7 font-medium text-primary dark:bg-primary-900 dark:text-ink-on-dark">
            <Markdown text={lesson.instructionsMarkdown} />
          </div>
          <div className="md-body mt-4">
            <Markdown text={lesson.contentMarkdown} />
          </div>
          {!!rules.checks?.length && (
            <>
              <h3 className="mt-6 mb-2 text-sm font-extrabold uppercase tracking-wide text-ink-muted">Critères de réussite</h3>
              <ul className="space-y-1.5">
                {rules.checks.map(c => (
                  <li key={c} className="flex items-start gap-2 text-sm leading-6 text-ink-muted dark:text-ink-dark-muted">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-accent" /> {c}
                  </li>
                ))}
              </ul>
            </>
          )}
          {lesson.hints.length > 0 && (
            <>
              <h3 className="mt-6 mb-2 text-sm font-extrabold uppercase tracking-wide text-ink-muted">
                Indices ({hintsShown}/{lesson.hints.length}) — gratuits, 0 XP perdu
              </h3>
              {lesson.hints.slice(0, hintsShown).map((h, i) => (
                <div key={i} className="mb-2 rounded-xl border-2 border-line-light bg-surface-subtle p-3 text-sm leading-6 dark:border-line-dark dark:bg-surface-dark">
                  <span className="font-bold text-accent">Indice {i + 1} :</span> {h}
                </div>
              ))}
              {hintsShown < lesson.hints.length && (
                <Button variant="outline" size="sm" onClick={() => setHintsShown(h => h + 1)}>
                  <IconBulb size={14} /> Révéler l&apos;indice {hintsShown + 1}
                </Button>
              )}
            </>
          )}
          {lesson.solutionCode && (
            <div className="mt-6">
              <Button variant="ghost" size="sm" onClick={() => setShowSolution(s => !s)} className="text-ink-muted">
                <IconEye size={14} /> {showSolution ? "Masquer" : "Voir"} la solution de référence
              </Button>
              {showSolution && (
                <pre className="mt-2 overflow-x-auto rounded-xl bg-surface-dark p-4 font-mono text-[12.5px] leading-6 text-ink-on-dark">
                  <code>{lesson.solutionCode}</code>
                </pre>
              )}
            </div>
          )}
        </aside>

        {/* Colonne 2 : éditeur + console */}
        <main className="flex min-h-0 min-w-0 flex-col bg-surface-dark overflow-x-hidden">
          <div className="flex items-center justify-between border-b-2 border-line-dark px-3 py-2">
            <span className="rounded-lg bg-primary px-2.5 py-1 font-mono text-xs font-bold text-white">
              {lesson.execEngine === "shell" || lesson.execEngine === "git" ? "terminal" : `main.${MONACO_LANG[lesson.execEngine] === "javascript" ? "js" : MONACO_LANG[lesson.execEngine] === "python" ? "py" : MONACO_LANG[lesson.execEngine] === "sql" ? "sql" : "txt"}`}
            </span>
            <span className="text-xs font-semibold text-ink-dark-muted">{engineLabel[lesson.execEngine] ?? lesson.execEngine}</span>
          </div>
          <div className="min-h-0 flex-1">
            <CodeEditor value={code} language={MONACO_LANG[lesson.execEngine] ?? "plaintext"} onChange={setCode} dark />
          </div>
          <div className="flex flex-wrap items-center gap-2 border-t-2 border-line-dark px-3 py-2.5">
            <Button onClick={() => runEngine(false)} disabled={running} size="sm" variant="primary">
              <IconPlayerPlay size={15} /> Exécuter
            </Button>
            <Button onClick={() => runEngine(true)} disabled={running} size="sm" variant="accent">
              <IconCircleCheck size={15} /> {running ? "Vérification…" : "Vérifier & Valider"}
            </Button>
            <Button onClick={() => { setCode(lesson.starterCode); setChecks([]); shellRef.current = null; }} size="sm" variant="ghost" className="border-slate-400 text-slate-300 hover:bg-slate-800 dark:border-line-dark dark:text-slate-300">
              <IconRotate size={15} /> Réinitialiser
            </Button>
          </div>
          {/* Console / résultats */}
          <div className="h-56 shrink-0 overflow-y-auto border-t-2 border-line-dark bg-surface-dark-subtle px-3 py-2 font-mono text-[12.5px] leading-6">
            {output.map((l, i) => (
              <p key={i} className={cn("whitespace-pre-wrap", l.level === "err" && "text-semantic-error", l.level === "sys" && "text-ink-dark-muted", l.level === "out" && "text-ink-on-dark")}>
                {l.level === "err" ? "✗ " : l.level === "sys" ? "» " : "  "}
                {l.text}
              </p>
            ))}
            <div ref={previewRef} className="mt-2" />
          </div>
          {/* Résultats de validation */}
          {checks.length > 0 && (
            <div className="max-h-44 shrink-0 overflow-y-auto border-t-2 border-line-dark bg-surface-light px-3 py-2.5 dark:bg-surface-dark">
              <p className="mb-1.5 text-xs font-extrabold uppercase tracking-wide text-ink-muted">Validation</p>
              {checks.map((c, i) => (
                <p key={i} className={cn("flex items-start gap-2 py-0.5 text-[13px] font-medium", c.ok ? "text-semantic-success" : "text-semantic-error")}>
                  <span className="mt-0.5 shrink-0 font-bold">{c.ok ? "✓" : "✗"}</span> {c.label}
                </p>
              ))}
              {checks.every(c => c.ok) && (
                <p className="mt-1.5 text-[13px] font-extrabold text-semantic-success">Bravo {userName} ! Exercice validé — XP ajoutés. 🎉</p>
              )}
            </div>
          )}
        </main>

        {/* Colonne 3 : Mentor IA */}
        <aside className="min-h-0 min-w-0 hidden border-l-2 border-line-light bg-surface-light md:flex md:flex-col dark:border-line-dark dark:bg-[#0B1120]">
          <MentorChat
            courseSlug={lesson.courseSlug}
            chapterSlug={lesson.chapterSlug}
            lessonSlug={lesson.slug}
            lastError={lastError}
            getContext={() => ({ code: codeRef.current, error: lastError })}
          />
        </aside>
      </div>

      {/* Modale de victoire */}
      {victory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-surface-dark/70 p-4" onClick={() => setVictory(null)}>
          <div className="card-flat w-full max-w-md p-8 text-center" onClick={e => e.stopPropagation()}>
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-accent text-primary">
              <IconTrophy size={32} stroke={2} />
            </span>
            <h2 className="mt-4 text-2xl font-extrabold">
              {victory.already ? "Leçon déjà validée !" : "Leçon réussie !"}
            </h2>
            {!victory.already && (
              <p className="mt-1 text-sm text-ink-muted">+<strong className="text-primary dark:text-accent">{victory.xpGained} XP</strong> encaissés</p>
            )}
            <div className="mt-5 grid grid-cols-3 gap-3">
              <div className="rounded-xl border-2 border-line-light bg-surface-subtle p-3 dark:border-line-dark dark:bg-surface-dark">
                <IconBolt size={18} className="mx-auto text-accent" />
                <p className="mt-1 font-extrabold">{victory.xp}</p>
                <p className="text-[11px] text-ink-muted">XP total</p>
              </div>
              <div className="rounded-xl border-2 border-line-light bg-surface-subtle p-3 dark:border-line-dark dark:bg-surface-dark">
                <IconCrown size={18} className="mx-auto text-accent" />
                <p className="mt-1 font-extrabold">Niv. {victory.level}{victory.levelUp ? " ↑" : ""}</p>
                <p className="text-[11px] text-ink-muted">{victory.levelUp ? "Niveau supérieur !" : "Progression"}</p>
              </div>
              <div className="rounded-xl border-2 border-line-light bg-surface-subtle p-3 dark:border-line-dark dark:bg-surface-dark">
                <IconFlame size={18} className="mx-auto text-accent" />
                <p className="mt-1 font-extrabold">{victory.streak}</p>
                <p className="text-[11px] text-ink-muted">jours de streak</p>
              </div>
            </div>
            {!!victory.newBadges.length && (
              <div className="mt-4 rounded-xl border-2 border-accent bg-accent-soft p-3 text-sm font-bold text-primary dark:bg-primary-900 dark:text-accent">
                <IconAward size={16} className="mr-1.5 inline" /> Nouveau(x) badge(s) : {victory.newBadges.join(", ")}
              </div>
            )}
            {victory.certificateCode && (
              <div className="mt-4 rounded-xl border-2 border-semantic-success bg-semantic-success/10 p-3 text-sm font-bold text-semantic-success">
                🏆 Parcours terminé ! Certificat {victory.certificateCode} émis — voir /certificates
              </div>
            )}
            <ProgressBar pct={((victory.xp % 200) / 200) * 100} className="mt-5" />
            <p className="mt-1 text-xs text-ink-muted">Niveau {victory.level} — {200 - (victory.xp % 200)} XP avant le suivant</p>
            <div className="mt-5 flex justify-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => setVictory(null)}><IconX size={14} /> Fermer</Button>
              {nextHref && <Button href={nextHref} variant="accent" size="sm">Leçon suivante <IconArrowRight size={14} /></Button>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/** Wrapper Markdown (react-markdown + GFM) réutilisable. */
export function Markdown({ text }: { text: string }) {
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]}>
      {text}
    </ReactMarkdown>
  );
}
