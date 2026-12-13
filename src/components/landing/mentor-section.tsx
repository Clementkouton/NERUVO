import { IconMessageCircle, IconRobot, IconShieldCheck, IconBulb } from "@tabler/icons-react";

const PRINCIPLES = [
  {
    icon: IconShieldCheck,
    title: "Socratique, jamais un correcteur",
    text: "Le Mentor analyse ton code et ton erreur, explique le concept avec une analogie concrète et te pose la bonne question — il ne colle jamais la solution.",
  },
  {
    icon: IconBulb,
    title: "Contexte automatique",
    text: "Il connaît la consigne exacte de la leçon, ton code en cours et la dernière sortie console : zéro copier-coller à faire de ton côté.",
  },
  {
    icon: IconRobot,
    title: "Propulsé par Groq",
    text: "Modèle GPT-OSS 120B en streaming temps réel sur /api/mentor/chat (repli automatique GPT-OSS 20B puis Qwen3 27B). Plan Explorateur : 10 messages par jour — Pro : illimité.",
  },
];

const MOCK = [
  { role: "user", name: "Toi", text: "Mon print affiche Hello, World! sans le point d'exclamation et je comprends pas…" },
  {
    role: "mentor",
    name: "Mentor NERUVO",
    text: "Regarde bien ta chaîne entre les guillemets : compare-la caractère par caractère avec la consigne « Hello, World! ». Que manque-t-il juste avant le ! ? Indice : en Python, tout ce qui est entre \"…\" est affiché tel quel.",
  },
  { role: "user", name: "Toi", text: "Ah ! Il me manque l'espace avant le point d'exclamation !" },
  { role: "mentor", name: "Mentor NERUVO", text: "Exactement ! Corrige et relance la validation — les 15 XP t'attendent. 🎯" },
];

export function MentorSection() {
  return (
    <section id="mentor" className="border-y-2 border-line-light bg-surface-light py-16 dark:border-line-dark dark:bg-surface-dark-subtle">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2">
        <div>
          <span className="inline-flex items-center gap-2 rounded-lg bg-accent-soft px-3 py-1.5 text-xs font-bold text-primary dark:bg-primary-900 dark:text-accent">
            <IconMessageCircle size={14} /> Le Mentor IA
          </span>
          <h2 className="mt-4 text-3xl font-extrabold text-primary dark:text-white">
            Un mentor qui t&apos;apprend à <span className="text-accent">penser</span>, pas à copier.
          </h2>
          <div className="mt-8 space-y-5">
            {PRINCIPLES.map(p => (
              <div key={p.title} className="flex gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-line-light bg-surface-subtle text-primary dark:border-line-dark dark:bg-surface-dark dark:text-accent">
                  <p.icon size={22} stroke={2} />
                </span>
                <div>
                  <h3 className="font-bold">{p.title}</h3>
                  <p className="mt-1 text-sm leading-6 text-ink-muted dark:text-ink-dark-muted">{p.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card-flat p-5">
          <div className="flex items-center gap-3 border-b-2 border-line-light pb-4 dark:border-line-dark">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-white">
              <IconRobot size={18} />
            </span>
            <div>
              <p className="text-sm font-bold">Mentor NERUVO</p>
              <p className="text-xs font-semibold text-semantic-success">● En ligne — GPT-OSS 120B (Groq)</p>
            </div>
          </div>
          <div className="mt-4 space-y-3">
            {MOCK.map((m, i) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={
                    m.role === "user"
                      ? "max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-4 py-2.5 text-sm leading-6 text-white"
                      : "max-w-[85%] rounded-2xl rounded-bl-sm border-2 border-line-light bg-surface-subtle px-4 py-2.5 text-sm leading-6 text-ink-dark dark:border-line-dark dark:bg-surface-dark dark:text-ink-on-dark"
                  }
                >
                  <p className="mb-0.5 text-[10px] font-bold uppercase tracking-wide opacity-70">{m.name}</p>
                  {m.text}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-2 rounded-xl border-2 border-line-light bg-surface-subtle px-4 py-3 text-sm text-ink-muted dark:border-line-dark dark:bg-surface-dark">
            Pose ta question… <span className="ml-auto text-xs font-semibold">Ctrl+↵</span>
          </div>
        </div>
      </div>
    </section>
  );
}
