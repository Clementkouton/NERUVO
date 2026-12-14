// ============================================================
// NERUVO — Assemblage du catalogue pédagogique
// Le catalogue complet est stocké en fragments valides dans
// src/data/catalog-parts/ (lisibles et diffables). Ce script les
// fusionne en src/data/catalog.json — exécuté automatiquement au
// `npm install` (hook postinstall) et au build.
// Fragments de cours partageant un slug → fusion des chapitres.
// V2 : transporte aussi les cartes vidéos FR (videos, chapterVideos).
// ============================================================
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const partsDir = join(here, "..", "src", "data", "catalog-parts");
const outFile = join(here, "..", "src", "data", "catalog.json");

const read = name => JSON.parse(readFileSync(join(partsDir, name), "utf8"));

const meta = read("part0-meta.json");
const chunkFiles = ["courses-1a", "courses-1b", "courses-2", "courses-3", "courses-4", "courses-5", "courses-6"];
const fragments = chunkFiles.flatMap(n => read(`${n}.json`));
const tail = read("part-last.json");

// Fusion : les fragments qui partagent un slug (ex : python en 1a + 1b)
// voient leurs chapitres concaténés dans l'ordre d'apparition.
const bySlug = new Map();
const order = [];
for (const frag of fragments) {
  const slug = frag.slug;
  if (!bySlug.has(slug)) {
    bySlug.set(slug, { ...frag });
    order.push(slug);
  } else {
    const existing = bySlug.get(slug);
    existing.chapters = [...(existing.chapters ?? []), ...(frag.chapters ?? [])];
  }
}

const catalog = {
  _meta: meta._meta,
  courses: order.map(slug => bySlug.get(slug)),
  badges: tail.badges ?? [],
  leaderboard: tail.leaderboard ?? [],
  sqlDb: tail.sqlDb ?? {},
  plans: tail.plans ?? [],
  videos: tail.videos ?? {},
  chapterVideos: tail.chapterVideos ?? {},
};

const lessons = catalog.courses.reduce(
  (a, c) => a + c.chapters.reduce((b, ch) => b + (ch.lessons?.length ?? 0), 0),
  0
);
writeFileSync(outFile, JSON.stringify(catalog, null, 2), "utf8");
console.log(`✅ catalog.json assemblé : ${catalog.courses.length} parcours, ${lessons} leçons, ${catalog.badges.length} badges, ${Object.keys(catalog.chapterVideos ?? {}).length} chapitres vidéo FR`);
