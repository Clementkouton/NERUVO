import Link from "next/link";
import catalog from "@/data/catalog.json";
import { CourseIcon } from "@/lib/icons";
import { Chip } from "@/components/ui/card";

const FEATURED = ["python", "javascript", "sql", "html"];
const LANG_LABEL: Record<string, string> = {
  python: "Python", html: "HTML", css: "CSS", javascript: "JavaScript", shell: "Shell",
  git: "Git", react: "React", sql: "SQL", cpp: "C++", théorie: "Théorie",
};

export function BentoGrid() {
  const courses = catalog.courses;
  const featured = FEATURED.map(slug => courses.find(c => c.slug === slug)!).filter(Boolean);
  const rest = courses.filter(c => !FEATURED.includes(c.slug));
  const lessonCount = (c: (typeof courses)[number]) => c.chapters.reduce((a, ch) => a + ch.lessons.length, 0);

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <div className="max-w-2xl">
        <h2 className="text-3xl font-extrabold text-primary dark:text-white">
          Une bibliothèque <span className="text-accent">bento</span> de parcours complets
        </h2>
        <p className="mt-3 text-ink-muted dark:text-ink-dark-muted">
          Structure pédagogique migrée de codedex.io, enrichie en français par NERUVO :
          théorie, exercices corrigés, indices progressifs et règles de validation automatique.
        </p>
      </div>

      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {featured.map((c, i) => (
          <Link
            key={c.slug}
            href={`/courses/${c.slug}`}
            className={`card-flat group p-6 transition-colors hover:border-accent ${i === 0 ? "md:col-span-2 md:row-span-1" : ""}`}
          >
            <div className="flex items-start justify-between">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-white group-hover:bg-accent group-hover:text-primary">
                <CourseIcon name={c.icon} size={26} />
              </span>
              <Chip>{c.difficulty}</Chip>
            </div>
            <h3 className="mt-4 text-xl font-bold">{c.title}</h3>
            <p className="mt-1.5 text-sm leading-6 text-ink-muted dark:text-ink-dark-muted">{c.tagline}</p>
            <div className="mt-4 flex items-center gap-3 text-xs font-semibold text-ink-muted">
              <span>{c.chapters.length} chapitres</span>
              <span className="h-1 w-1 rounded-full bg-accent" />
              <span>{lessonCount(c)} leçons</span>
              <span className="ml-auto font-bold text-primary group-hover:text-accent dark:text-accent">Commencer →</span>
            </div>
          </Link>
        ))}

        {rest.map(c => (
          <Link
            key={c.slug}
            href={`/courses/${c.slug}`}
            className="card-flat group flex items-center gap-4 p-4 transition-colors hover:border-accent"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary dark:bg-primary-900 dark:text-accent">
              <CourseIcon name={c.icon} size={22} />
            </span>
            <div className="min-w-0">
              <h3 className="truncate font-bold">{c.title}</h3>
              <p className="truncate text-xs text-ink-muted">{lessonCount(c)} leçons · {LANG_LABEL[c.language] ?? c.language}</p>
            </div>
          </Link>
        ))}

        <Link
          href="/courses"
          className="flex flex-col items-start justify-center rounded-2xl border-2 border-dashed border-accent bg-accent-soft p-6 transition-colors hover:bg-accent-200 dark:bg-primary-900"
        >
          <p className="text-2xl font-extrabold text-primary dark:text-accent">+ 12 nouveaux</p>
          <p className="mt-1 text-sm font-semibold text-primary dark:text-ink-on-dark">
            Java, Node.js, Pandas, Machine Learning, Phaser, C#, Lua… migrés du sitemap Codédex.
          </p>
          <p className="mt-3 text-sm font-bold text-primary dark:text-accent">Tout voir →</p>
        </Link>
      </div>
    </section>
  );
}
