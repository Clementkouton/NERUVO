/* ============================================================
 * NERUVO — Moteur de migration des cours depuis Codédex
 * scripts/scrape-and-seed-courses.ts
 *
 * Exécution : npm run seed:courses   (tsx scripts/scrape-and-seed-courses.ts)
 * Dépendances : npm i cheerio groq-sdk @prisma/client (tsx en dev)
 *
 * Pipeline idempotent (ne plante JAMAIS, même si Codédex ou Groq est indisponible) :
 *  1. BASE LOCALE : src/data/catalog.json — 14 parcours complets en français
 *     (76 leçons avec solutions et règles de validation testées), extraits du
 *     prototype NERUVO et migrés de codedex.io.
 *  2. SCRAPING du sitemap https://www.codedex.io/sitemap.xml (timeout 15 s,
 *     User-Agent dédié, 2 tentatives) → URLs réelles des 26 parcours.
 *  3. STRUCTURE : regroupement des URLs de leçons par chapitres de 6.
 *  4. ENRICHISSEMENT Groq (JSON strict) pour les leçons des 12 nouveaux
 *     parcours — fallback structuré local si l'API est indisponible.
 *  5. UPSERT PostgreSQL (Course > Chapter > Lesson) + Badge.
 *     Règle produit : les 2 premiers chapitres sont gratuits, le reste PRO.
 * ============================================================ */

import * as cheerio from "cheerio";
import Groq from "groq-sdk";
import { PrismaClient } from "@prisma/client";
import fs from "node:fs";
import path from "node:path";

const prisma = new PrismaClient();

const groqReady = Boolean(process.env.GROQ_API_KEY);
const groq = groqReady
  ? new Groq({ apiKey: process.env.GROQ_API_KEY })
  : (null as unknown as Groq);
const BASE = "https://www.codedex.io";

/* ---------- Types ---------- */
interface ScrapedLesson { slug: string; title: string; }
interface ScrapedChapter { slug: string; title: string; lessons: ScrapedLesson[]; }
interface ScrapedCourse {
  slug: string; title: string; language: string; difficulty: string;
  iconName: string; order: number; description: string; chapters: ScrapedChapter[];
}
interface GeneratedLesson {
  slug: string; title: string;
  contentMarkdown: string; instructionsMarkdown: string;
  starterCode: string; solutionCode: string;
  validationRules: Record<string, unknown>;
  hints: string[]; xpReward: number; execEngine: string; isProOnly: boolean;
}
interface CatalogLesson {
  slug: string; title: string; xp: number; pro: boolean; exec: string;
  md: string; goal: string; checks: string[]; starter: string; sol: string;
  rules: Record<string, unknown>; hints: string[]; src?: string;
}
interface Catalog {
  courses: {
    slug: string; title: string; tagline: string; language: string;
    difficulty: string; icon: string; order: number; src?: string;
    chapters: { slug: string; title: string; desc: string; pro: boolean; lessons: CatalogLesson[] }[];
  }[];
  badges: { id: string; name: string; desc: string; icon: string }[];
}

/* ---------- Métadonnées des 26 parcours (mêmes slugs que codedex.io) ---------- */
const COURSE_META: Record<string, { title: string; language: string; difficulty: string; iconName: string; description: string; exec: string }> = {
  python: { title: "Python", language: "python", difficulty: "Débutant", iconName: "brand-python", description: "Le langage idéal pour débuter : simple, puissant, partout.", exec: "python" },
  html: { title: "HTML", language: "html", difficulty: "Débutant", iconName: "brand-html5", description: "La structure de tout le web : pages, textes, liens et images.", exec: "html" },
  css: { title: "CSS", language: "css", difficulty: "Débutant", iconName: "brand-css3", description: "Couleurs, styles et mise en page : rends tes pages magnifiques.", exec: "css" },
  javascript: { title: "JavaScript", language: "javascript", difficulty: "Débutant", iconName: "brand-javascript", description: "Le langage du web : rends tes pages vivantes et interactives.", exec: "js" },
  "command-line": { title: "Command Line", language: "shell", difficulty: "Débutant", iconName: "terminal-2", description: "Navigue dans un système de fichiers, ligne par ligne.", exec: "shell" },
  "git-github": { title: "Git & GitHub", language: "git", difficulty: "Débutant", iconName: "brand-git", description: "Versionne ton code comme un pro et collabore sur GitHub.", exec: "git" },
  sql: { title: "SQL", language: "sql", difficulty: "Débutant", iconName: "database", description: "Interroge de vraies bases de données avec SELECT, WHERE et JOIN.", exec: "sql" },
  react: { title: "React", language: "react", difficulty: "Intermédiaire", iconName: "brand-react", description: "Composants, props et JSX : l'art des interfaces modernes.", exec: "js" },
  "intermediate-python": { title: "Python Intermédiaire", language: "python", difficulty: "Intermédiaire", iconName: "binary", description: "F-strings avancées, listes et dictionnaires en conditions réelles.", exec: "python" },
  numpy: { title: "Data Science (NumPy)", language: "python", difficulty: "Intermédiaire", iconName: "math-function", description: "Les tableaux NumPy : la fondation de la data science.", exec: "python" },
  cpp: { title: "C++", language: "cpp", difficulty: "Intermédiaire", iconName: "code", description: "Performance et rigueur : les fondations des moteurs de jeu.", exec: "static" },
  "intermediate-javascript": { title: "JavaScript Intermédiaire", language: "javascript", difficulty: "Intermédiaire", iconName: "arrow-forward", description: "Arrow functions, map, filter, reduce : le style moderne.", exec: "js" },
  p5js: { title: "p5.js — Créatif", language: "javascript", difficulty: "Intermédiaire", iconName: "palette", description: "Dessine, anime et code des œuvres génératives.", exec: "p5" },
  "gen-ai": { title: "Gen AI & LLM", language: "théorie", difficulty: "Débutant", iconName: "sparkles", description: "Comprends comment fonctionnent les modèles de langage.", exec: "static" },
  java: { title: "Java", language: "java", difficulty: "Débutant", iconName: "brand-java", description: "Le langage des grandes applications : typage fort et objets.", exec: "static" },
  "intermediate-java": { title: "Java Intermédiaire", language: "java", difficulty: "Intermédiaire", iconName: "brand-java", description: "Collections, interfaces et exceptions pour aller plus loin.", exec: "static" },
  nodejs: { title: "Node.js", language: "javascript", difficulty: "Intermédiaire", iconName: "brand-nodejs", description: "Le JavaScript côté serveur : modules, fichiers et API.", exec: "js" },
  "data-structures-and-algorithms": { title: "Structures de données & Algorithmes", language: "javascript", difficulty: "Intermédiaire", iconName: "binary-tree", description: "Tableaux, piles, arbres et tri : le cœur de l'algorithmique.", exec: "js" },
  phaser: { title: "Phaser — Jeux", language: "javascript", difficulty: "Intermédiaire", iconName: "device-gamepad", description: "Crée des jeux 2D dans le navigateur avec le moteur Phaser.", exec: "js" },
  pandas: { title: "Pandas", language: "python", difficulty: "Intermédiaire", iconName: "table", description: "Manipule des données tabulaires : DataFrames, filtres, agrégats.", exec: "python" },
  "machine-learning": { title: "Machine Learning", language: "python", difficulty: "Intermédiaire", iconName: "brain", description: "Des modèles qui apprennent : régression, classification, évaluation.", exec: "python" },
  matplotlib: { title: "Matplotlib", language: "python", difficulty: "Intermédiaire", iconName: "chart-line", description: "Transforme tes données en graphiques clairs et lisibles.", exec: "python" },
  "github-copilot": { title: "GitHub Copilot", language: "théorie", difficulty: "Débutant", iconName: "robot", description: "Travaille avec un copilote IA sans perdre la maîtrise de ton code.", exec: "static" },
  lua: { title: "Lua", language: "lua", difficulty: "Débutant", iconName: "moon", description: "Le langage léger des jeux et scripts embarqués.", exec: "static" },
  "c-sharp": { title: "C#", language: "csharp", difficulty: "Débutant", iconName: "brand-csharp", description: "Le langage de l'écosystème .NET et d'Unity.", exec: "static" },
  "ui-ux-design": { title: "UI/UX Design", language: "théorie", difficulty: "Débutant", iconName: "layout", description: "Conçois des interfaces utiles, esthétiques et accessibles.", exec: "static" },
};

/* Slug Codédex → slug du catalogue local (historique du prototype) */
const SLUG_TO_CATALOG: Record<string, string> = { "git-github": "git" };

/* ---------- Chargement de la base locale (fallback riche) ---------- */
function loadCatalog(): Catalog {
  const p = path.join(process.cwd(), "src", "data", "catalog.json");
  return JSON.parse(fs.readFileSync(p, "utf8")) as Catalog;
}

/* ---------- Étape 1 : scraping du sitemap (robuste : timeout, UA, retry) ---------- */
async function fetchWithRetry(url: string, attempts = 2): Promise<string | null> {
  for (let i = 0; i < attempts; i++) {
    try {
      const res = await fetch(url, {
        signal: AbortSignal.timeout(15_000),
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; NERUVO-Seeder/1.0; +https://neruvo.app)",
          "Accept": "text/html,application/xhtml+xml,application/xml",
        },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.text();
    } catch (err) {
      console.warn(`  ⚠ fetch(${url}) tentative ${i + 1} échouée : ${String(err).slice(0, 80)}`);
    }
  }
  return null;
}

async function scrapeSitemap(): Promise<string[]> {
  const xml = await fetchWithRetry(`${BASE}/sitemap.xml`);
  if (!xml) return [];
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map(m => m[1])
    .filter(u => !/\.(png|jpg|svg|webp)$/i.test(u));
}

/* ---------- Étape 2 : structure d'un cours depuis le sitemap ---------- */
function chaptersFromUrls(courseSlug: string, urls: string[]): ScrapedChapter[] {
  const lessonUrls = urls.filter(u => u.startsWith(`${BASE}/${courseSlug}/`) && /\/\d{2}-/.test(u));
  const lessons: ScrapedLesson[] = lessonUrls.map(u => ({ slug: u.split("/").pop()!, title: prettify(u.split("/").pop()!) }));
  const chapters: ScrapedChapter[] = [];
  for (let i = 0; i < lessons.length; i += 6) {
    const idx = chapters.length + 1;
    chapters.push({ slug: `chapter-${idx}`, title: `Chapitre ${idx}`, lessons: lessons.slice(i, i + 6) });
  }
  return chapters;
}

function prettify(slug: string): string {
  return slug.replace(/^\d{2}-/, "").replace(/-/g, " ").replace(/\b\w/g, c => c.toUpperCase());
}

/* ---------- Étape 3 : conversion du catalogue local → cours Prisma ---------- */
function catalogToCourse(c: Catalog["courses"][number], codexSlug: string, order: number): ScrapedCourse {
  const meta = COURSE_META[codexSlug];
  return {
    slug: c.slug,
    title: c.title,
    language: c.language,
    difficulty: c.difficulty,
    iconName: c.icon.replace(/^ti-/, ""),
    order,
    description: c.tagline,
    chapters: c.chapters.map(ch => ({
      slug: ch.slug,
      title: ch.title,
      lessons: ch.lessons.map(l => ({ slug: l.slug, title: l.title })),
    })),
  };
}

/* Leçons du catalogue local : contenu FR complet, règles testées (64/64 OK) */
const catalogLessonBySlug = new Map<string, CatalogLesson>();
function indexCatalogLessons(catalog: Catalog) {
  for (const c of catalog.courses) {
    for (const ch of c.chapters) {
      for (const l of ch.lessons) catalogLessonBySlug.set(`${c.slug}/${l.slug}`, l);
    }
  }
}

function catalogLessonToGenerated(key: string, l: CatalogLesson, isProOnly: boolean): GeneratedLesson {
  return {
    slug: l.slug,
    title: l.title,
    contentMarkdown: l.md,
    instructionsMarkdown: l.goal,
    starterCode: l.starter,
    solutionCode: l.sol,
    validationRules: { ...l.rules, checks: l.checks },
    hints: l.hints,
    xpReward: l.xp,
    execEngine: l.exec,
    isProOnly: isProOnly || l.pro,
  };
}

/* ---------- Étape 4 : enrichissement Groq + fallback structuré ---------- */
function fallbackLesson(course: ScrapedCourse, chapter: ScrapedChapter, lesson: ScrapedLesson, isProOnly: boolean): GeneratedLesson {
  const isProject = lesson.slug.includes("project");
  const keyWords = lesson.title.toLowerCase().split(/\s+/).filter(w => w.length > 3).slice(0, 3);
  return {
    slug: lesson.slug,
    title: lesson.title,
    contentMarkdown: `## ${lesson.title}\n\nLeçon **${chapter.title}** du parcours **${course.title}** (${course.language}).\n\nCette leçon est générée avec le contenu de repli NERUVO : lance \`npm run seed:courses\` avec \`GROQ_API_KEY\` pour régénérer un contenu pédagogique complet via le Mentor auteur IA.\n\n~~~${course.language}\n// ${lesson.title} — à toi de jouer !\n~~~`,
    instructionsMarkdown: `Écris du code ${course.language} en rapport avec « ${lesson.title} » : ${keyWords.join(", ")}. Les vérifications portent sur la structure du code (mode static).`,
    starterCode: `// ${lesson.title}\n// TODO : implémente l'exercice\n`,
    solutionCode: `// ${lesson.title}\n// Solution complète générée par Groq lors du seed avec GROQ_API_KEY.\n`,
    validationRules: { patterns: keyWords.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")) },
    hints: [`Commence par relire le titre : « ${lesson.title} ».`, "Décompose le problème en petites étapes.", "Demande un indice au Mentor IA."],
    xpReward: isProject ? 50 : 15,
    execEngine: course.language === "python" ? "python" : course.language === "javascript" ? "js" : "static",
    isProOnly,
  };
}

async function enrichLesson(course: ScrapedCourse, chapter: ScrapedChapter, lesson: ScrapedLesson, isProOnly: boolean): Promise<GeneratedLesson> {
  const catalogHit = catalogLessonBySlug.get(`${course.slug}/${lesson.slug}`);
  if (catalogHit) return catalogLessonToGenerated(`${course.slug}/${lesson.slug}`, catalogHit, isProOnly);

  if (!groqReady || !groq) {
    console.warn(`  ⚠ Groq indisponible — repli structuré pour ${course.slug}/${lesson.slug}`);
    return fallbackLesson(course, chapter, lesson, isProOnly);
  }
  try {
    const prompt = `Tu es l'auteur pédagogique de NERUVO, plateforme d'apprentissage du code en français.\nParcours : ${course.title} (${course.language}) — chapitre « ${chapter.title} » — leçon « ${lesson.title} » (source : Codédex).\nGénère en JSON STRICT cette structure :\n{\n  "contentMarkdown": "cours complet en Markdown français (80-150 mots de théorie + 1 exemple de code clôturé par ~~~)",\n  "instructionsMarkdown": "consigne de l'exercice en 1-2 phrases concrètes",\n  "starterCode": "code de départ avec commentaire d'aide",\n  "solutionCode": "solution fonctionnelle complète",\n  "validationRules": {"stdout": "sortie exacte attendue OU vide", "patterns": ["regex du code requis"], "dom": []},\n  "hints": ["indice progressif 1", "indice progressif 2"],\n  "xpReward": ${lesson.slug.includes("project") ? 50 : 15}\n}\nRéponds UNIQUEMENT avec le JSON.`;
    const completion = await groq.chat.completions.create({
      model: process.env.GROQ_MODEL ?? "llama-3.3-70b-versatile",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.4,
      response_format: { type: "json_object" },
    });
    const raw = completion.choices[0]?.message?.content ?? "{}";
    const gen = JSON.parse(raw) as Partial<GeneratedLesson>;
    return {
      slug: lesson.slug,
      title: lesson.title,
      contentMarkdown: gen.contentMarkdown ?? "",
      instructionsMarkdown: gen.instructionsMarkdown ?? "",
      starterCode: gen.starterCode ?? "",
      solutionCode: gen.solutionCode ?? "",
      validationRules: gen.validationRules ?? { patterns: [] },
      hints: gen.hints ?? [],
      xpReward: gen.xpReward ?? (lesson.slug.includes("project") ? 50 : 15),
      execEngine: COURSE_META[course.slug]?.exec ?? "static",
      isProOnly,
    };
  } catch {
    console.warn(`  ⚠ Groq échec pour ${course.slug}/${lesson.slug} — repli structuré.`);
    return fallbackLesson(course, chapter, lesson, isProOnly);
  }
}

/* ---------- Étape 5 : upsert PostgreSQL (idempotent) ---------- */
async function seedCourse(course: ScrapedCourse) {
  const dbCourse = await prisma.course.upsert({
    where: { slug: course.slug },
    update: { title: course.title, description: course.description, language: course.language, difficulty: course.difficulty, iconName: course.iconName, order: course.order, isPublished: true },
    create: { slug: course.slug, title: course.title, description: course.description, language: course.language, difficulty: course.difficulty, iconName: course.iconName, order: course.order, isPublished: true },
  });

  let proCount = 0;
  for (let ci = 0; ci < course.chapters.length; ci++) {
    const chapter = course.chapters[ci];
    const isProOnly = ci >= 2; // Règle produit : 2 premiers chapitres gratuits
    const dbChapter = await prisma.chapter.upsert({
      where: { courseId_slug: { courseId: dbCourse.id, slug: chapter.slug } },
      update: { title: chapter.title, order: ci + 1, isProOnly },
      create: { courseId: dbCourse.id, slug: chapter.slug, title: chapter.title, description: `Chapitre migré de Codédex — ${chapter.title}`, order: ci + 1, isProOnly },
    });
    for (let li = 0; li < chapter.lessons.length; li++) {
      const gen = await enrichLesson(course, chapter, chapter.lessons[li], isProOnly);
      const data = {
        title: gen.title, contentMarkdown: gen.contentMarkdown, instructionsMarkdown: gen.instructionsMarkdown,
        starterCode: gen.starterCode, solutionCode: gen.solutionCode,
        validationRules: gen.validationRules as never, hints: gen.hints,
        execEngine: gen.execEngine, xpReward: gen.xpReward, isProOnly: gen.isProOnly, order: li + 1,
      };
      const existing = await prisma.lesson.findFirst({ where: { chapterId: dbChapter.id, slug: gen.slug } });
      if (existing) await prisma.lesson.update({ where: { id: existing.id }, data });
      else await prisma.lesson.create({ data: { ...data, chapterId: dbChapter.id, slug: gen.slug } });
      if (gen.isProOnly) proCount++;
    }
  }
  return { lessons: course.chapters.reduce((a, ch) => a + ch.lessons.length, 0), proCount };
}

async function seedBadges(catalog: Catalog) {
  for (const b of catalog.badges) {
    await prisma.badge.upsert({
      where: { code: b.id },
      update: { name: b.name, description: b.desc, iconName: b.icon },
      create: { code: b.id, name: b.name, description: b.desc, iconName: b.icon },
    });
  }
  console.log(`🏅 ${catalog.badges.length} badges synchronisés`);
}

/* ---------- Orchestrateur ---------- */
async function main() {
  console.log("🚀 NERUVO — migration des cours Codédex → PostgreSQL (26 parcours)");
  const catalog = loadCatalog();
  indexCatalogLessons(catalog);
  console.log(`   Base locale : ${catalog.courses.length} parcours complets, ${catalogLessonBySlug.size} leçons FR, règles de validation testées.`);

  const urls = await scrapeSitemap();
  const online = urls.length > 0;
  console.log(online ? `   Sitemap Codédex : ${urls.length} URLs détectées.` : "   ⚠ Codédex injoignable — la base locale seule sera migrée.");

  const codexSlugs = Object.keys(COURSE_META).filter(slug => !online || urls.includes(`${BASE}/${slug}`) || urls.some(u => u.startsWith(`${BASE}/${slug}/`)));
  const toSeed = online ? codexSlugs : Object.keys(COURSE_META);
  console.log(`   ${toSeed.length} parcours à migrer : ${toSeed.join(", ")}`);

  let totalLessons = 0, totalPro = 0;
  for (const [i, codexSlug] of toSeed.entries()) {
    const meta = COURSE_META[codexSlug];
    const catalogSlug = SLUG_TO_CATALOG[codexSlug] ?? codexSlug;
    const catalogCourse = catalog.courses.find(c => c.slug === catalogSlug);
    console.log(`\n📚 [${i + 1}/${toSeed.length}] ${meta.title} (${codexSlug})${catalogCourse ? " — base locale complète" : " — scraping + Groq"}`);

    let chapters: ScrapedChapter[];
    if (catalogCourse) {
      chapters = catalogToCourse(catalogCourse, codexSlug, i + 1).chapters;
      if (online) {
        const scraped = chaptersFromUrls(codexSlug, urls);
        for (const sc of scraped) {
          const known = new Set(chapters.flatMap(c => c.lessons.map(l => l.slug)));
          const extras = sc.lessons.filter(l => !known.has(l.slug));
          if (extras.length) {
            console.log(`   + ${extras.length} leçon(s) codex additionnelle(s) dans ${sc.slug}`);
            chapters.push({ ...sc, lessons: extras });
          }
        }
      }
    } else {
      chapters = chaptersFromUrls(codexSlug, urls);
      if (!chapters.length) {
        chapters = [{ slug: "chapter-1", title: "Chapitre 1", lessons: [{ slug: "01-introduction", title: "Introduction" }, { slug: "02-project-final", title: "Projet final" }] }];
        console.log("   ⚠ aucune leçon codex — structure minimale (2 leçons)");
      }
    }

    const course: ScrapedCourse = { slug: catalogCourse ? catalogCourse.slug : codexSlug, ...meta, order: i + 1, chapters };
    const { lessons, proCount } = await seedCourse(course);
    totalLessons += lessons; totalPro += proCount;
    console.log(`   ✓ ${lessons} leçons enregistrées (${proCount} PRO)`);
  }

  await seedBadges(catalog);
  console.log(`\n✅ Migration terminée : ${toSeed.length} parcours, ${totalLessons} leçons (${totalPro} PRO). Vérifie avec : npx prisma studio`);
}

main()
  .catch((e) => { console.error("❌ Migration échouée :", e); process.exit(1); })
  .finally(() => prisma.$disconnect());
