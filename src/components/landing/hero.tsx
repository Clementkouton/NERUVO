import { IconBolt, IconSchool, IconSparkles, IconWorld } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { HeroDemo } from "./hero-demo";

const STATS = [
  { icon: IconSchool, value: "26", label: "parcours interactifs" },
  { icon: IconBolt, value: "1 500+", label: "XP à gagner" },
  { icon: IconWorld, value: "100 %", label: "navigateur, zéro install" },
  { icon: IconSparkles, value: "IA", label: "mentor socratique" },
];

export function Hero() {
  return (
    <section className="border-b-2 border-line-dark bg-primary text-white">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
        <div>
          <span className="inline-flex items-center gap-2 rounded-lg border-2 border-primary-soft bg-primary-hover px-3 py-1.5 text-xs font-bold text-accent">
            <IconSparkles size={14} /> Mentor IA Groq — tu codes, il guide
          </span>
          <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-[3.4rem]">
            Apprends à coder <span className="text-accent">par la pratique</span>, pas en regardant des vidéos.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-ink-on-dark/90">
            26 parcours interactifs — Python, Web, SQL, Data Science, IA — avec un éditeur pro,
            une exécution 100 % navigateur et un Mentor IA qui t&apos;aide à trouver la solution
            <strong className="text-accent"> sans jamais te la donner</strong>.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button href="/register" variant="accent" size="lg">
              Créer mon compte gratuit
            </Button>
            <Button href="/courses" size="lg" className="border-2 border-line-dark bg-transparent text-white hover:bg-primary-hover">
              Explorer les parcours
            </Button>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {STATS.map(s => (
              <div key={s.label} className="rounded-xl border-2 border-line-dark bg-primary-hover p-3.5">
                <s.icon size={20} className="text-accent" stroke={2} />
                <p className="mt-2 text-xl font-extrabold">{s.value}</p>
                <p className="text-xs font-medium text-ink-on-dark/80">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
        <div>
          <HeroDemo />
          <p className="mt-3 text-center text-xs text-ink-on-dark/70">
            Le moteur Python (Pyodide/WebAssembly) s&apos;exécute de la même façon dans les leçons — dans un Web Worker, sans Docker.
          </p>
        </div>
      </div>
    </section>
  );
}
