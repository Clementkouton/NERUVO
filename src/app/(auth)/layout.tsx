// Layout auth — inspiré Nexus 3D adapté en flat NERUVO : panneau gauche
// navy avec formes géométriques unies (zéro dégradé), panneau droit formulaire.
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Panneau gauche — navy flat */}
      <div className="relative hidden overflow-hidden bg-primary lg:block">
        {/* Formes géométriques unies, animées en douceur */}
        <div className="absolute left-[8%] top-[14%] h-16 w-16 rounded-2xl bg-accent motion-safe:animate-bounce-slow" />
        <div className="absolute right-[12%] top-[22%] h-24 w-24 rounded-full border-4 border-primary-soft" />
        <div className="absolute bottom-[18%] left-[16%] h-10 w-10 rounded-xl bg-primary-soft motion-safe:animate-bounce-slower" />
        <div className="absolute bottom-[28%] right-[8%] h-14 w-14 rounded-full bg-accent/90" />
        <div className="absolute left-[40%] top-[8%] h-4 w-4 rounded-full bg-white/20" />
        <div className="absolute left-[28%] bottom-[8%] h-8 w-32 rounded-xl bg-primary-hover" />
        <div className="relative z-10 flex h-full flex-col justify-between p-12">
          <p className="text-xl font-extrabold tracking-tight text-white">
            NERUVO<span className="text-accent">.</span>
          </p>
          <div>
            <h2 className="max-w-md text-3xl font-extrabold leading-tight text-white">
              Rejoins les codeurs qui <span className="text-accent">pratiquent</span> chaque jour.
            </h2>
            <p className="mt-4 max-w-md text-sm leading-7 text-ink-on-dark/85">
              26 parcours, 76 leçons corrigées, un Mentor IA socratique et des certificats
              vérifiables. Ton code s&apos;exécute directement dans le navigateur.
            </p>
            <div className="mt-8 flex gap-8">
              <div>
                <p className="text-2xl font-extrabold text-accent">1 500 XP</p>
                <p className="text-xs text-ink-on-dark/75">parcourables dès aujourd&apos;hui</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-accent">10 badges</p>
                <p className="text-xs text-ink-on-dark/75">à débloquer</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-accent">100 %</p>
                <p className="text-xs text-ink-on-dark/75">navigateur, zéro install</p>
              </div>
            </div>
          </div>
          <p className="text-xs text-ink-on-dark/60">Sessions JWT sécurisées · Mots de passe bcrypt · Tokens hashés</p>
        </div>
      </div>
      {/* Panneau droit — formulaire */}
      <div className="flex items-center justify-center bg-surface-subtle px-4 py-12 dark:bg-surface-dark">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}
