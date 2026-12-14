// ============================================================
// NERUVO — Extracteur du catalogue pédagogique du prototype
// Exécute les blocs <script> inline de neruvo.html dans une VM
// Node, puis sérialise window.N (COURSES, BADGES, SQLDB,
// PAYMENTS_PLANS, LEADERBOARD, BUILDS) vers prisma/catalog.json
// Usage : node /home/z/my-project/scripts/extract_catalog.mjs
// ============================================================
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";

const HTML_PATH = process.argv[2] ?? "/home/z/my-project/download/neruvo.html";
const OUT_PATH = process.argv[3] ?? path.join(process.cwd(), "src", "data", "catalog.json");

const html = fs.readFileSync(HTML_PATH, "utf8");
const blocks = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]);

// Sandbox : window et self pointent vers le même objet (comme dans un navigateur)
const sandbox = { console, setTimeout, clearTimeout, Math, JSON };
sandbox.window = sandbox;
sandbox.self = sandbox;
sandbox.globalThis = sandbox;
const ctx = vm.createContext(sandbox);

let executed = 0;
let failed = 0;
for (const [i, code] of blocks.entries()) {
  // On n'exécute que les blocs de données (catalogue) — les blocs UI échoueraient
  if (!/(course\(|window\.N\s*=|window\.N\.(BADGES|SQLDB|PAYMENTS_PLANS|LEADERBOARD|BUILDS))/.test(code)) continue;
  try {
    vm.runInContext(code, ctx, { timeout: 10000, filename: `block-${i}.js` });
    executed++;
  } catch (e) {
    failed++;
    console.error(`⚠ bloc ${i} : ${String(e.message).slice(0, 120)}`);
  }
}

const N = sandbox.N ?? {};
const courses = N.COURSES ?? [];
const lessonCount = courses.reduce((acc, c) => acc + (c.chapters ?? []).reduce((a, ch) => a + (ch.lessons ?? []).length, 0), 0);

console.log(`blocs exécutés : ${executed}, échoués : ${failed}`);
console.log(`cours : ${courses.length}, leçons : ${lessonCount}`);
console.log(`badges : ${(N.BADGES ?? []).length}, sqlDb tables : ${Object.keys(N.SQLDB ?? {}).length}, plans : ${(N.PAYMENTS_PLANS ?? []).length}`);

const out = {
  _meta: {
    extractedAt: new Date().toISOString(),
    source: "neruvo.html (prototype NERUVO — structure réelle codex migrée)",
    courses: courses.length,
    lessons: lessonCount,
  },
  courses,
  badges: N.BADGES ?? [],
  leaderboard: N.LEADERBOARD ?? [],
  sqlDb: N.SQLDB ?? {},
  plans: N.PAYMENTS_PLANS ?? [],
};
fs.mkdirSync(new URL(".", "file://" + OUT_PATH).pathname, { recursive: true });
fs.writeFileSync(OUT_PATH, JSON.stringify(out, null, 2), "utf8");
console.log(`✅ écrit : ${OUT_PATH} (${(fs.statSync(OUT_PATH).size / 1024).toFixed(1)} Ko)`);
