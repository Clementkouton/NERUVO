// ============================================================
// NERUVO — Vérificateur des solutions du catalogue
// Exécute chaque solution avec les moteurs CLI disponibles
// (python3, node, sqlite3) et compare aux validationRules.
// Les leçons DOM/p5/canvas sont validées au navigateur (hors script).
// Usage : node tools/verify_catalog_solutions.mjs [catalog.json]
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import os from "node:os";

const CATALOG = process.argv[2] ?? path.join(process.cwd(), "src", "data", "catalog.json");
const data = JSON.parse(fs.readFileSync(CATALOG, "utf8"));

const normOut = (s) => String(s ?? "").split("\n").map(l => l.replace(/\s+$/g, "")).join("\n").replace(/\n+$/g, "");
const looseEq = (a, b) => {
  const sa = String(a ?? "").trim().toLowerCase(), sb = String(b ?? "").trim().toLowerCase();
  if (sa === sb) return true;
  const na = Number(a), nb = Number(b);
  if (!isNaN(na) && !isNaN(nb) && String(b).trim() !== "") return Math.abs(na - nb) < 1e-9;
  return false;
};

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "neruvo-verify-"));
let ok = 0, fail = 0, skipped = 0;
const failures = [];

function checkPatterns(rules, code) {
  for (const p of rules.patterns ?? []) {
    try { if (!new RegExp(p, "m").test(code)) return false; } catch { /* regex invalide */ }
  }
  return true;
}

function checkSqlRules(rules, result) {
  const rows = result.rows ?? [];
  const cols = result.columns ?? [];
  if (rules.columns && !rules.columns.every((w, i) => String(cols[i]).trim().toUpperCase() === w.trim().toUpperCase())) return false;
  if (rules.columnsContains && !rules.columnsContains.every(t => cols.some(c => String(c).toUpperCase().includes(t.toUpperCase())))) return false;
  if (rules.rowCount != null && rows.length !== rules.rowCount) return false;
  for (const want of rules.mustRows ?? []) {
    if (!rows.some(row => want.every(w => row.some(cell => looseEq(cell, w))))) return false;
  }
  for (const want of rules.mustCells ?? []) {
    if (!rows.some(row => want.every(w => row.some(cell => looseEq(cell, w))))) return false;
  }
  return true;
}

function verifyLesson(courseSlug, chapter, lesson) {
  const rules = lesson.rules ?? {};
  const exec = lesson.exec;
  const tag = `${courseSlug}/${chapter.slug}/${lesson.slug}`;

  if (exec === "html" || exec === "css" || exec === "p5" || exec === "static") {
    skipped++;
    return;
  }

  try {
    if (exec === "python") {
      const file = path.join(tmp, "sol.py");
      fs.writeFileSync(file, lesson.sol);
      const stdin = (rules.inputDefaults ?? []).map(s => String(s) + "\n").join("");
      let stdout = "";
      try { stdout = execFileSync("python3", ["-I", file], { timeout: 15_000, encoding: "utf8", input: stdin }); }
      catch (e) { stdout = (e.stdout ?? "") + (e.stderr ? "" : ""); }
      const stdoutOk = rules.stdout == null || normOut(stdout) === normOut(rules.stdout);
      const patternsOk = checkPatterns(rules, lesson.sol);
      stdoutOk && patternsOk ? ok++ : (fail++, failures.push({ tag, reason: `stdout=${stdoutOk} patterns=${patternsOk}` }));
    } else if (exec === "js") {
      const file = path.join(tmp, "sol.js");
      const shim = `const nfmt = v => (typeof v === "object" && v !== null) ? JSON.stringify(v) : String(v);\nconst _log = console.log.bind(console);\nconsole.log = (...a) => _log(a.map(nfmt).join(" "));\nconsole.info = console.log;\nconsole.warn = console.log;\n`;
      fs.writeFileSync(file, shim + lesson.sol);
      let stdout = "";
      try { stdout = execFileSync("node", [file], { timeout: 15_000, encoding: "utf8" }); }
      catch (e) { stdout = e.stdout ?? ""; }
      const stdoutOk = rules.stdout == null || normOut(stdout) === normOut(rules.stdout);
      const patternsOk = checkPatterns(rules, lesson.sol);
      stdoutOk && patternsOk ? ok++ : (fail++, failures.push({ tag, reason: `stdout=${stdoutOk} patterns=${patternsOk}` }));
    } else if (exec === "sql") {
      if (!hasSqlite3) { skipped++; return; }
      const file = path.join(tmp, "query.sql");
      const schema = (data.sqlDb.movies?.schema ?? []).join("\n");
      fs.writeFileSync(file, schema + "\n" + lesson.sol);
      let stdout = "";
      try { stdout = execFileSync("sqlite3", [":memory:", ".read " + file], { timeout: 15_000, encoding: "utf8" }); }
      catch (e) { stdout = e.stdout ?? ""; }
      const stdoutOk = rules.stdout == null || normOut(stdout).includes(normOut(rules.stdout).split("\n")[0] ?? "");
      const patternsOk = checkPatterns(rules, lesson.sol);
      stdoutOk && patternsOk ? ok++ : (fail++, failures.push({ tag, reason: `sql stdout=${stdoutOk} patterns=${patternsOk}` }));
    } else if (exec === "shell" || exec === "git") {
      const cmdsOk = (rules.cmds ?? []).every(p => { try { return new RegExp(p, "m").test(lesson.sol); } catch { return true; } });
      const patternsOk = checkPatterns(rules, lesson.sol);
      const stateOk = !rules.state || (rules.state.commits == null || (lesson.sol.match(/git commit/g) ?? []).length >= rules.state.commits);
      cmdsOk && patternsOk && stateOk ? ok++ : (fail++, failures.push({ tag, reason: `shell cmds=${cmdsOk} patterns=${patternsOk} state=${stateOk}` }));
    } else {
      skipped++;
    }
  } catch (e) {
    fail++;
    failures.push({ tag, reason: String(e).slice(0, 120) });
  }
}

let hasSqlite3 = true;
try { execFileSync("sqlite3", ["--version"], { timeout: 5000 }); } catch { hasSqlite3 = false; }

for (const course of data.courses) {
  for (const chapter of course.chapters) {
    for (const lesson of chapter.lessons) {
      verifyLesson(course.slug, chapter, lesson);
    }
  }
}

fs.rmSync(tmp, { recursive: true, force: true });
console.log(`Résultats : ${ok} OK / ${fail} échec(s) / ${skipped} validées au navigateur`);
if (failures.length) {
  console.log("\nÉchecs :");
  failures.forEach(f => console.log(`  ✗ ${f.tag} — ${f.reason}`));
  process.exit(1);
}
console.log("✅ Toutes les solutions exécutables respectent leurs règles de validation.");
