// ============================================================
// NERUVO — Statistiques détaillées + témoignages structurés
// (aplat unis, compteurs JetBrains Mono, citations cartonnées).
// ============================================================
import catalog from "@/data/catalog.json";
import { BUILDS } from "@/data/builds";
import { PRACTICE_EXERCISES } from "@/data/practice";
import { IconBolt, IconBook2, IconCpu, IconQuote, IconTarget, IconVideo } from "@tabler/icons-react";

interface Testimonial {
  name: string;
  role: string;
  quote: string;
  level: number;
  xp: number;
}

const TESTIMONIALS: Testimonial[] = [
  {
    name: "Awa D.",
    role: "Étudiante en gestion, Dakar",
    quote: "Le Mentor m'a fait comprendre les boucles en deux jours alors que j'avais abandonné deux fois avant. Les indices progressifs changent tout : on trouve soi-même, donc on retient.",
    level: 6,
    xp: 1040,
  },
  {
    name: "Moussa T.",
    role: "Développeur autodidacte",
    quote: "La base SQL réelle dans le navigateur, c'est ce qui me manquait. J'écris mes requêtes, je vois le tableau du résultat tout de suite — plus besoin d'installer MySQL.",
    level: 8,
    xp: 1520,
  },
  {
    name: "Fatou N.",
    role: "Reconversion web design",
    quote: "Les builds guidés m'ont donné un vrai portfolio : carte de profil, to-do list, analyse de ventes. La grille d'évaluation m'a appris à relire mon code comme une professionnelle.",
    level: 5,
    xp: 860,
  },
];

export function StatsSection() {
  const lessons = catalog.courses.reduce(
    (a, c) => a + c.chapters.reduce((b, ch) => b + ch.lessons.length, 0),
    0
  );
  const chapters = catalog.courses.reduce((a, c) => a + c.chapters.length, 0);
  const videos = Object.keys((catalog as unknown as { chapterVideos?: Record<string, unknown> }).chapterVideos ?? {}).length;

  const STATS = [
    { icon: IconBook2, value: String(catalog.courses.length), label: "parcours complets" },
    { icon: IconTarget, value: `${chapters}`, label: "chapitres structurés" },
    { icon: IconBolt, value: `${lessons}`, label: "leçons enrichies en français" },
    { icon: IconVideo, value: `${videos}`, label: "chapitres avec vidéo FR" },
    { icon: IconCpu, value: "4", label: "moteurs d'exécution navigateur" },
    { icon: IconTarget, value: `${PRACTICE_EXERCISES.length}`, label: "défis d'entraînement" },
    { icon: IconBolt, value: `${lessons * 15 + BUILDS.reduce((s, b) => s + b.xp, 0) + PRACTICE_EXERCISES.reduce((s, e) => s + e.xp, 0)}`, label: "XP mobilisables" },
    { icon: IconCpu, value: "0", label: "installation requise" },
  ];

  return (
    <section className="border-b-2 border-line-light bg-surface-subtle dark:border-line-dark dark:bg-[#090D16]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-extrabold text-primary dark:text-white">
            Des chiffres, pas des promesses
          </h2>
          <p className="mt-3 leading-7 text-ink-muted dark:text-ink-dark-muted">
            Tout le catalogue est réellement exécutable dans le navigateur et rédigé en
            français impeccable — compteurs vérifiables sur les pages publiques.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {STATS.map(s => (
            <div key={s.label} className="rounded-xl border-2 border-line-light bg-surface-light p-4 dark:border-line-dark dark:bg-[#111827]">
              <s.icon size={20} className="text-accent" stroke={2} />
              <p className="mt-2 font-mono text-2xl font-extrabold text-primary dark:text-white">{s.value}</p>
              <p className="text-xs font-semibold leading-5 text-ink-muted dark:text-ink-dark-muted">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {TESTIMONIALS.map(t => (
            <figure key={t.name} className="card-flat flex flex-col p-6">
              <IconQuote size={22} className="text-accent" />
              <blockquote className="mt-3 flex-1 text-sm leading-7 text-ink-dark dark:text-ink-on-dark">
                « {t.quote} »
              </blockquote>
              <figcaption className="mt-4 flex items-center gap-3 border-t-2 border-line-light pt-4 dark:border-line-dark">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary font-mono text-sm font-extrabold text-accent">
                  {t.name.slice(0, 1)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-extrabold text-primary dark:text-white">{t.name}</span>
                  <span className="block truncate text-xs text-ink-muted dark:text-ink-dark-muted">{t.role}</span>
                </span>
                <span className="rounded-lg border-2 border-accent bg-accent-soft px-2 py-1 font-mono text-[10.5px] font-bold text-primary dark:bg-[#161F33] dark:text-accent">
                  Niv. {t.level} · {t.xp} XP
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
