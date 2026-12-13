// ============================================================
// NERUVO — Validation des exercices (client)
// Portage fidèle de validateRules du prototype : sortie console,
// motifs regex, assertions DOM, résultats SQL, commandes shell/git.
// ============================================================
import type { CanvasResult, DomResult, DomRule, ShellState, ShellSim, SqlResult } from "./engines";

export interface LessonValidationRules {
  stdout?: string;
  stdoutContains?: string[];
  stdoutAny?: string[];
  patterns?: string[];
  minLen?: number;
  dom?: DomRule[];
  columns?: string[];
  columnsContains?: string[];
  rowCount?: number;
  mustRows?: unknown[][];
  mustCells?: unknown[][];
  cmds?: string[];
  state?: {
    gitInit?: boolean;
    commits?: number;
    commitMsg?: string;
    fileExists?: string;
    fileMissing?: string;
    fileMissing2?: string;
    cwdEndsWith?: string;
  };
  canvas?: { minPixels?: number };
  checks?: string[];
}

export interface ValidationContext {
  stdout: string;
  code: string;
  domResults: DomResult[];
  sqlResult: SqlResult | null;
  canvasResult: CanvasResult | null;
  shellHistory: string;
  shellState: Partial<ShellState> | null;
  shellObj: ShellSim | null;
}

export interface CheckResult {
  label: string;
  ok: boolean;
}

const normOut = (s: string | null | undefined): string =>
  String(s ?? "")
    .split("\n")
    .map(l => l.replace(/\s+$/g, ""))
    .join("\n")
    .replace(/\n+$/g, "");

function looseEq(a: unknown, b: unknown): boolean {
  const sa = String(a ?? "").trim().toLowerCase();
  const sb = String(b ?? "").trim().toLowerCase();
  if (sa === sb) return true;
  const na = Number(a);
  const nb = Number(b);
  if (!isNaN(na) && !isNaN(nb) && String(b).trim() !== "") return Math.abs(na - nb) < 1e-9;
  return false;
}

function sameCols(res: SqlResult | null, want: string[]): boolean {
  const got = res?.columns ?? [];
  if (got.length !== want.length) return false;
  return want.every((w, i) => String(got[i]).trim().toUpperCase() === w.trim().toUpperCase());
}

function rowFound(res: SqlResult | null, want: unknown[]): boolean {
  const rows = res?.rows ?? [];
  return rows.some(row => want.every(w => row.some(cell => looseEq(cell, w))));
}

function countPatterns(patterns: string[], text: string): { n: number; total: number } {
  let n = 0;
  patterns.forEach(p => {
    try {
      if (new RegExp(p, "m").test(text)) n++;
    } catch {
      /* regex invalide : ignorée */
    }
  });
  return { n, total: patterns.length };
}

export function validateRules(rules: LessonValidationRules | null | undefined, ctx: ValidationContext): CheckResult[] {
  const r = rules ?? {};
  const res: CheckResult[] = [];

  if (r.stdout != null) {
    res.push({ label: "Sortie console identique à celle attendue", ok: normOut(ctx.stdout) === normOut(r.stdout) });
  }
  (r.stdoutContains ?? []).forEach(t =>
    res.push({ label: `La sortie contient « ${t} »`, ok: normOut(ctx.stdout).indexOf(t) !== -1 })
  );
  if (r.stdoutAny?.length) {
    res.push({
      label: "Un verdict cohérent s'affiche (égalité, victoire ou défaite)",
      ok: r.stdoutAny.some(t => normOut(ctx.stdout).indexOf(t) !== -1),
    });
  }
  if (r.patterns?.length) {
    const { n, total } = countPatterns(r.patterns, ctx.code);
    res.push({ label: `Structure du code : motifs requis vérifiés (${n}/${total})`, ok: n === total });
  }
  if (r.minLen) {
    res.push({ label: `Réponse suffisamment développée (${(ctx.code || "").length}/${r.minLen} caractères)`, ok: (ctx.code || "").length >= r.minLen });
  }
  (ctx.domResults ?? []).forEach(d => res.push(d));
  if (r.columns) {
    res.push({ label: "Colonnes retournées : " + r.columns.join(", "), ok: sameCols(ctx.sqlResult, r.columns) });
  }
  if (r.columnsContains) {
    res.push({
      label: "Colonnes d'agrégat présentes (COUNT / AVG…)",
      ok: r.columnsContains.every(t => (ctx.sqlResult?.columns ?? []).some(c => String(c).toUpperCase().indexOf(t.toUpperCase()) !== -1)),
    });
  }
  if (r.rowCount != null) {
    res.push({ label: `Exactement ${r.rowCount} ligne(s) retournée(s)`, ok: (ctx.sqlResult?.rows ?? []).length === r.rowCount });
  }
  (r.mustRows ?? []).forEach(row => res.push({ label: "Ligne attendue présente : " + row.join(" / "), ok: rowFound(ctx.sqlResult, row) }));
  (r.mustCells ?? []).forEach(row =>
    res.push({
      label: "Résultat contenant « " + row.join(" · ") + " »",
      ok: (ctx.sqlResult?.rows ?? []).some(rw => row.every(w => rw.some(cell => looseEq(cell, w)))),
    })
  );
  if (r.cmds?.length) {
    const { n, total } = countPatterns(r.cmds, ctx.shellHistory);
    res.push({ label: `Commandes requises exécutées (${n}/${total})`, ok: n === total });
  }
  if (r.state) {
    const st = ctx.shellState ?? {};
    const git = st.git;
    const stRules = r.state;
    if (stRules.gitInit != null) res.push({ label: "Dépôt Git initialisé (.git présent)", ok: !!git?.inited === !!stRules.gitInit });
    if (stRules.commits != null) res.push({ label: `Au moins ${stRules.commits} commit(s)`, ok: (git?.commits.length ?? 0) >= stRules.commits });
    if (stRules.commitMsg) res.push({ label: `Un commit contient « ${stRules.commitMsg} »`, ok: !!git?.commits.some(c => c.msg.indexOf(stRules.commitMsg!) !== -1) });
    const shell = ctx.shellObj;
    const fileChecks: ["fileExists" | "fileMissing" | "fileMissing2", "exists" | "missing"][] = [
      ["fileExists", "exists"],
      ["fileMissing", "missing"],
      ["fileMissing2", "missing"],
    ];
    fileChecks.forEach(([k, mode]) => {
      const path = stRules[k];
      if (!path || !shell) return;
      const present = shell.exists(path);
      res.push({
        label: (mode === "exists" ? "Fichier présent : " : "Fichier supprimé : ") + path,
        ok: mode === "exists" ? present : !present,
      });
    });
    if (stRules.cwdEndsWith) {
      res.push({ label: "Répertoire courant : …/" + stRules.cwdEndsWith, ok: !!st.cwd && st.cwd.endsWith(stRules.cwdEndsWith) });
    }
  }
  if (r.canvas && ctx.canvasResult) res.push(ctx.canvasResult);
  return res;
}
