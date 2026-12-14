"use client";

// ============================================================
// NERUVO — Aperçu réel de l'IDE avec onglets multi-langages
// (Python, JavaScript, SQL, HTML/CSS). Extrait fidèle de l'IDE
// des leçons : fichier, éditeur sombre, console/aperçu attendus.
// ============================================================
import { useState } from "react";
import { IconCode, IconPlayerPlay } from "@tabler/icons-react";
import { cn } from "@/lib/utils";

interface TabDef {
  id: string;
  label: string;
  file: string;
  badge: string;
  code: string;
  kind: "console" | "sql" | "preview";
  output: string[];
}

const TABS: TabDef[] = [
  {
    id: "python",
    label: "Python",
    file: "main.py",
    badge: "Pyodide · WebAssembly",
    kind: "console",
    code: `# Mission : la machine à bissap du marché Sandaga
prix = 500          # FCFA par verre
verres = 3

total = prix * verres
print(f"Total : {total} FCFA")

def monnaie(paiement):
    return paiement - total

print("Monnaie à rendre :", monnaie(2000))`,
    output: ["Total : 1500 FCFA", "Monnaie à rendre : 500"],
  },
  {
    id: "js",
    label: "JavaScript",
    file: "main.js",
    badge: "Iframe sandboxée",
    kind: "console",
    code: `const parcours = ["Python", "HTML", "CSS", "JS"];

parcours.forEach((cours, i) => {
  console.log(\`Étape \${i + 1} : \${cours}\`);
});

const xp = parcours.length * 15;
console.log(\`XP gagnés : \${xp}\`);`,
    output: ["Étape 1 : Python", "Étape 2 : HTML", "Étape 3 : CSS", "Étape 4 : JS", "XP gagnés : 60"],
  },
  {
    id: "sql",
    label: "SQL",
    file: "main.sql",
    badge: "sql.js · SQLite",
    kind: "sql",
    code: `-- Base movies : title, year, genre, rating
SELECT genre, COUNT(*) AS total
FROM movies
GROUP BY genre
ORDER BY total DESC;`,
    output: ["genre | total", "Action | 42", "Comédie | 31", "Animation | 18"],
  },
  {
    id: "html",
    label: "HTML/CSS",
    file: "index.html",
    badge: "Iframe sandboxée",
    kind: "preview",
    code: `<div class="carte">
  <h2>awa_codes</h2>
  <p>Apprentie développeuse — Python et SQL.</p>
  <button>Suivre</button>
</div>

<style>
  .carte {
    background: #FFFFFF;
    border: 2px solid #DCE2EC;
    border-radius: 16px;
    padding: 20px;
  }
  h2 { color: #0A1D56; }
  button { background: #FFA500; }
</style>`,
    output: ["Aperçu visuel : carte blanche, titre bleu nuit, bouton ambré"],
  },
];

export function IdePreview() {
  const [idx, setIdx] = useState(0);
  const tab = TABS[idx];

  return (
    <section className="border-b-2 border-line-light bg-surface-subtle dark:border-line-dark dark:bg-[#090D16]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="flex items-center justify-center gap-2 text-sm font-extrabold text-accent">
            <IconCode size={18} /> L&apos;IDE de NERUVO, sans rien installer
          </p>
          <h2 className="mt-2 text-3xl font-extrabold text-primary dark:text-white">
            Un vrai éditeur, quatre langages, exécution immédiate
          </h2>
          <p className="mt-3 leading-7 text-ink-muted dark:text-ink-dark-muted">
            Le même environnement que dans les leçons : onglets multi-langages, moteur
            Python WebAssembly, SQLite réel et aperçu Web sandboxé — 100 % dans ton navigateur.
          </p>
        </div>

        <div className="mx-auto mt-10 max-w-4xl">
          {/* Onglets de langages */}
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Choisir le langage de l'aperçu IDE">
            {TABS.map((t, i) => (
              <button
                key={t.id}
                role="tab"
                aria-selected={i === idx}
                onClick={() => setIdx(i)}
                className={cn(
                  "rounded-xl border-2 px-4 py-2 text-sm font-extrabold transition-colors",
                  i === idx
                    ? "border-accent bg-accent text-primary shadow-[3px_3px_0px_#0A1D56]"
                    : "border-line-light bg-surface-light text-primary hover:border-accent dark:border-line-dark dark:bg-surface-dark dark:text-accent"
                )}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Fenêtre IDE */}
          <div className="mt-4 overflow-hidden rounded-2xl border-2 border-line-dark bg-surface-dark shadow-[6px_6px_0px_#0A1D56]">
            <div className="flex items-center justify-between border-b-2 border-line-dark px-4 py-2.5">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-semantic-error" />
                <span className="h-3 w-3 rounded-full bg-accent" />
                <span className="h-3 w-3 rounded-full bg-semantic-success" />
                <span className="ml-2 rounded-lg bg-primary px-2.5 py-1 font-mono text-xs font-bold text-white">
                  {tab.file}
                </span>
              </div>
              <span className="font-mono text-[11px] font-bold text-ink-dark-muted">{tab.badge}</span>
            </div>
            <pre className="max-h-72 overflow-auto p-4 font-mono text-[12.5px] leading-6 text-ink-on-dark">
              <code>{tab.code}</code>
            </pre>
            <div className="border-t-2 border-line-dark bg-surface-dark-subtle px-4 py-3">
              <p className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wide text-ink-dark-muted">
                <IconPlayerPlay size={12} className="text-accent" />
                {tab.kind === "preview" ? "Aperçu visuel" : tab.kind === "sql" ? "Résultat" : "Console"}
              </p>
              <div className="mt-2 rounded-lg border-2 border-line-dark bg-surface-dark p-3 font-mono text-[12.5px] leading-6">
                {tab.output.map((l, i) => (
                  <p key={i} className={cn(
                    "whitespace-pre-wrap",
                    tab.kind === "sql" && i === 0 ? "font-bold text-accent" : "text-ink-on-dark"
                  )}>
                    {l}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
