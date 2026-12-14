"use client";

import { useRef, useState } from "react";
import { IconPlayerPlay, IconRotate, IconCheck } from "@tabler/icons-react";

/**
 * Mini-démo interactive du hero : exécute du JavaScript RÉEL dans une
 * iframe sandboxée (même mécanisme que l'IDE des leçons JS) et affiche
 * la console. Aucun serveur : tout tourne dans le navigateur.
 */
const SAMPLES = [
  {
    lang: "JavaScript",
    code: `const langage = "JavaScript";\nconst lecons = 9;\n\nconsole.log("=== Bienvenue sur NERUVO ===");\nconsole.log(\`Parcours : \${langage} (\${lecons} leçons)\`);\n\nfor (let i = 1; i <= 3; i++) {\n  console.log(\`XP après leçon \${i} : \${i * 15}\`);\n}`,
    expected: "=== Bienvenue sur NERUVO ===\nParcours : JavaScript (9 leçons)\nXP après leçon 1 : 15\nXP après leçon 2 : 30\nXP après leçon 3 : 45",
  },
  {
    lang: "Boucles",
    code: `let pyramide = "";\nfor (let i = 0; i < 5; i++) {\n  pyramide += " ".repeat(4 - i) + "*".repeat(2 * i + 1) + "\\n";\n}\nconsole.log(pyramide);`,
    expected: "    *\n   ***\n  *****\n *******\n*********",
  },
];

export function HeroDemo() {
  const [output, setOutput] = useState<string>("");
  const [done, setDone] = useState(false);
  const [idx, setIdx] = useState(0);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  function run() {
    const sample = SAMPLES[idx];
    setDone(false);
    setOutput("");
    const lines: string[] = [];
    const handler = (e: MessageEvent) => {
      if (e.data && (e.data as { neruvoConsole?: boolean }).neruvoConsole) {
        lines.push((e.data as { text: string }).text);
        setOutput(lines.join("\n"));
        if (lines.join("\n") === sample.expected) setDone(true);
      }
    };
    window.addEventListener("message", handler);
    const iframe = document.createElement("iframe");
    iframe.setAttribute("sandbox", "allow-scripts");
    iframe.style.display = "none";
    iframe.srcdoc = `<!DOCTYPE html><html><body><scr` + `ipt>
      function fmt(v){ try { return typeof v === "object" ? JSON.stringify(v) : String(v); } catch(e) { return String(v); } }
      ["log","info"].forEach(function(m){ console[m] = function(){ parent.postMessage({ neruvoConsole:true, level:"out", text:Array.prototype.map.call(arguments, fmt).join(" ") }, "*"); }); });
      try { ${sample.code} } catch (e) { console.log("Erreur : " + e.message); }
    </scr` + `ipt></body></html>`;
    document.body.appendChild(iframe);
    setTimeout(() => {
      window.removeEventListener("message", handler);
      iframe.remove();
    }, 2000);
  }

  const sample = SAMPLES[idx];

  return (
    <div className="card-flat overflow-hidden p-0">
      {/* Barre d'onglets flat */}
      <div className="flex items-center justify-between border-b-2 border-line-light bg-surface-subtle px-4 py-2.5 dark:border-line-dark dark:bg-surface-dark">
        <div className="flex items-center gap-2">
          <span className="rounded-lg bg-primary px-2.5 py-1 text-xs font-bold text-white">main.js</span>
          <span className="hidden text-xs font-semibold text-ink-muted sm:block">Exécution réelle dans ton navigateur</span>
        </div>
        <div className="flex items-center gap-1.5">
          {SAMPLES.map((_, i) => (
            <button
              key={i}
              onClick={() => { setIdx(i); setOutput(""); setDone(false); }}
              className={`h-2.5 w-6 rounded-full ${i === idx ? "bg-accent" : "bg-line-light dark:bg-line-dark"}`}
              aria-label={`Exemple ${i + 1}`}
            />
          ))}
        </div>
      </div>
      {/* Code */}
      <pre className="max-h-56 overflow-auto bg-surface-dark p-4 font-mono text-[12.5px] leading-6 text-ink-on-dark">
        <code>{sample.code}</code>
      </pre>
      {/* Console */}
      <div className="border-t-2 border-line-light p-4 dark:border-line-dark">
        <div className="flex items-center justify-between">
          <p className="text-xs font-bold uppercase tracking-wide text-ink-muted">Console</p>
          <div className="flex items-center gap-2">
            {done && (
              <span className="flex items-center gap-1 text-xs font-bold text-semantic-success">
                <IconCheck size={14} /> Sortie exacte !
              </span>
            )}
            <button
              onClick={run}
              className="flex items-center gap-1.5 rounded-lg border-2 border-accent bg-accent px-3 py-1.5 text-xs font-bold text-primary hover:bg-accent-hover hover:border-accent-hover"
            >
              {output ? <IconRotate size={14} /> : <IconPlayerPlay size={14} />} {output ? "Rejouer" : "Exécuter"}
            </button>
          </div>
        </div>
        <pre className="mt-2 min-h-20 rounded-lg border-2 border-line-light bg-surface-subtle p-3 font-mono text-[12.5px] leading-6 text-ink-dark dark:border-line-dark dark:bg-surface-dark dark:text-ink-on-dark">
          {/* whitespace-pre-wrap + break-words : le texte long passe à la ligne
              au lieu de déborder horizontalement de la mini-console */}
          <code className="whitespace-pre-wrap break-words">{output || "▶ Clique sur « Exécuter » — le code tourne vraiment, ici, sans serveur."}</code>
        </pre>
      </div>
    </div>
  );
}
