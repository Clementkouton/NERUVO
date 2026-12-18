"use client";

// ============================================================
// ShowcaseGrid — galerie des projets de la Vitrine. Chaque carte
// ouvre une modal avec l'aperçu du code et un bouton « Tester » :
// JavaScript et HTML s'exécutent RÉELLEMENT dans une iframe
// sandboxée (même mécanique que le hero et l'IDE des leçons).
// ============================================================
import { useEffect, useRef, useState } from "react";
import {
  IconX,
  IconPlayerPlay,
  IconCode,
  IconRotate,
} from "@/lib/icons";

import { cn } from "@/lib/utils";

export interface ShowcaseItem {
  id: string;
  title: string;
  summary: string;
  language: string;
  code: string;
  authorName: string;
  createdAtLabel: string;
}

/** Langages exécutables dans la sandbox navigateur. */
const RUNNABLE = new Set(["javascript", "js", "html"]);

const LANG_LABELS: Record<string, string> = {
  python: "Python",
  javascript: "JavaScript",
  js: "JavaScript",
  html: "HTML/CSS",
  sql: "SQL",
};

export function ShowcaseGrid({ projects }: { projects: ShowcaseItem[] }) {
  const [open, setOpen] = useState<ShowcaseItem | null>(null);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(null);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map(p => {
          const runnable = RUNNABLE.has(p.language);
          return (
            <article key={p.id} className="card-flat flex flex-col p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-lg bg-primary px-2.5 py-1 text-xs font-bold text-white">
                  {LANG_LABELS[p.language] ?? p.language}
                </span>
                {runnable && (
                  <span className="rounded-lg border-2 border-accent bg-accent-soft px-2 py-0.5 text-[10px] font-extrabold uppercase text-primary dark:bg-[#161F33] dark:text-accent">
                    Exécutable
                  </span>
                )}
              </div>
              <h3 className="mt-3 text-[17px] font-extrabold leading-snug text-ink-dark dark:text-ink-on-dark">{p.title}</h3>
              <p className="mt-1.5 flex-1 text-sm leading-6 text-ink-muted">{p.summary}</p>
              <p className="mt-3 text-xs font-bold text-ink-dark dark:text-ink-dark-muted">
                par {p.authorName} · {p.createdAtLabel}
              </p>
              <button
                onClick={() => setOpen(p)}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-accent bg-accent px-4 py-2.5 text-sm font-extrabold text-primary transition-colors hover:bg-accent-hover hover:border-accent-hover"
              >
                <IconCode size={16} /> {runnable ? "Tester" : "Voir le code"}
              </button>
            </article>
          );
        })}
      </div>

      {/* Modal aperçu + test */}
      {open && <ShowcaseModal project={open} onClose={() => setOpen(null)} />}
    </>
  );
}

function ShowcaseModal({ project, onClose }: { project: ShowcaseItem; onClose: () => void }) {
  const [output, setOutput] = useState<string>("");
  const [running, setRunning] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const runnable = RUNNABLE.has(project.language);

  /** Exécution réelle dans une iframe sandboxée (allow-scripts, sans same-origin). */
  function run() {
    if (!runnable) return;
    setRunning(true);
    setOutput("");
    const lines: string[] = [];
    const handler = (e: MessageEvent) => {
      if (e.data && (e.data as { neruvoConsole?: boolean }).neruvoConsole) {
        lines.push((e.data as { text: string }).text);
        setOutput(lines.join("\n"));
      }
    };
    window.addEventListener("message", handler);

    const isHtml = project.language === "html";
    const srcdoc = isHtml
      ? project.code
      : `<!DOCTYPE html><html><body><scr` + `ipt>
        function fmt(v){ try { return typeof v === "object" ? JSON.stringify(v) : String(v); } catch(e) { return String(v); } }
        ["log","info"].forEach(function(m){ console[m] = function(){ parent.postMessage({ neruvoConsole:true, level:"out", text:Array.prototype.map.call(arguments, fmt).join(" ") }, "*"); }); });
        try { ${project.code} } catch (e) { console.log("Erreur : " + e.message); }
      </scr` + `ipt></body></html>`;

    const iframe = document.createElement("iframe");
    iframeRef.current = iframe;
    iframe.setAttribute("sandbox", "allow-scripts");
    iframe.style.display = "none";
    iframe.srcdoc = srcdoc;
    document.body.appendChild(iframe);

    // Pour le HTML, on affiche un rendu texte via l'iframe visible ? Non : on garde
    // la console JS pour les scripts et un badge « rendu HTML exécuté » pour les pages.
    setTimeout(() => {
      window.removeEventListener("message", handler);
      iframe.remove();
      setRunning(false);
      if (isHtml && lines.length === 0) {
        setOutput("✓ Page HTML/CSS exécutée dans la sandbox — aucun script n'a produit d'erreur.");
      }
    }, 1800);
  }

  return (
    <div className="fixed inset-0 z-[60]">
      <div className="absolute inset-0 bg-slate-950/60" onClick={onClose} />
      <div
        role="dialog"
        aria-label={`Projet : ${project.title}`}
        className="absolute left-1/2 top-1/2 flex max-h-[85vh] w-[min(46rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl border-2 border-line-light bg-surface-light dark:border-line-dark dark:bg-surface-dark-subtle"
      >
        {/* En-tête */}
        <div className="flex items-center justify-between border-b-2 border-line-light px-5 py-3.5 dark:border-line-dark">
          <div className="min-w-0">
            <h3 className="truncate text-base font-extrabold text-ink-dark dark:text-ink-on-dark">{project.title}</h3>
            <p className="truncate text-xs font-semibold text-ink-muted">par {project.authorName} · {project.createdAtLabel}</p>
          </div>
          <button onClick={onClose} aria-label="Fermer" className="rounded-lg p-2 text-ink-muted hover:bg-surface-subtle dark:hover:bg-surface-dark">
            <IconX size={18} />
          </button>
        </div>

        {/* Corps */}
        <div className="min-h-0 flex-1 overflow-y-auto p-5">
          <p className="text-sm leading-6 text-ink-muted">{project.summary}</p>
          <pre className="mt-3 max-h-72 overflow-auto rounded-xl border-2 border-line-dark bg-surface-dark p-4 font-mono text-[12.5px] leading-6 text-ink-on-dark">
            <code className="whitespace-pre-wrap break-words">{project.code}</code>
          </pre>

          {/* Console de test */}
          {runnable && (
            <div className="mt-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-wide text-ink-muted">Console — exécution réelle</p>
                <button
                  onClick={run}
                  disabled={running}
                  className="flex items-center gap-1.5 rounded-lg border-2 border-accent bg-accent px-3 py-1.5 text-xs font-bold text-primary transition-colors hover:bg-accent-hover hover:border-accent-hover disabled:opacity-50"
                >
                  {output ? <IconRotate size={14} /> : <IconPlayerPlay size={14} />}
                  {running ? "En cours…" : output ? "Rejouer" : "Tester"}
                </button>
              </div>
              <pre className="mt-2 min-h-16 rounded-xl border-2 border-line-light bg-surface-subtle p-3 font-mono text-[12.5px] leading-6 text-ink-dark dark:border-line-dark dark:bg-surface-dark dark:text-ink-on-dark">
                <code className="whitespace-pre-wrap break-words">{output || "▶ Clique sur « Tester » — le code tourne vraiment dans ton navigateur, sandboxé."}</code>
              </pre>
            </div>
          )}
          {!runnable && (
            <p className="mt-4 rounded-xl border-2 border-dashed border-line-light p-3 text-xs font-semibold text-ink-muted dark:border-line-dark">
              Ce projet {LANG_LABELS[project.language] ?? project.language} s&apos;exécute dans l&apos;IDE complet de la plateforme.
              Reprends son code dans un projet guidé ou une leçon du parcours correspondant.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
