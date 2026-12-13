const FAQS = [
  {
    q: "Est-ce que je dois installer Python ou un autre logiciel ?",
    a: "Non. Python s'exécute dans ton navigateur via Pyodide (WebAssembly) dans un Web Worker, JavaScript dans une iframe sandboxée, SQL via sql.js/SQLite (base « Ciné Popcorn » réelle). Tout tourne chez toi, sans Docker ni serveur.",
  },
  {
    q: "Le Mentor IA peut-il me donner la solution ?",
    a: "Non, et c'est voulu. Le prompt système du Mentor est socratique : il analyse ton code et ton erreur, explique le concept, pointe la ligne qui pose problème et te pose une question — jamais la réponse complète prête à coller.",
  },
  {
    q: "D'où viennent les cours ?",
    a: "La structure pédagogique (26 parcours, chapitres, progression des leçons) est migrée du sitemap public de codedex.io par le script npm run seed:courses, puis enrichie en français et complétée par les exercices corrigés NERUVO (76 leçons avec solutions testées).",
  },
  {
    q: "Comment fonctionne le paiement SasPay ?",
    a: "Tu choisis un plan (5 000 FCFA/mois ou 25 000 FCFA à vie), tu es redirigé vers SasPay (mobile money ou carte). Le webhook signé HMAC-SHA256 confirme le paiement, active ton accès Pro et t'envoie le reçu par email. Le paiement par PIN démo 0000 est disponible en test.",
  },
  {
    q: "Les certificats sont-ils vérifiables ?",
    a: "Oui. Chaque parcours terminé génère un certificat avec un code public au format NRV-XXXX-XXXX, vérifiable par n'importe qui sur la page /verify/[code] — nom, parcours, date d'émission.",
  },
  {
    q: "Mes données sont-elles en sécurité ?",
    a: "Les mots de passe sont hashés avec bcrypt (10 tours), les sessions sont des JWT signés dans un cookie httpOnly, et les tokens de réinitialisation sont stockés hashés avec une expiration d'une heure.",
  },
];

export function Faq() {
  return (
    <section id="faq" className="border-t-2 border-line-light bg-surface-light py-16 dark:border-line-dark dark:bg-surface-dark-subtle">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <h2 className="text-center text-3xl font-extrabold text-primary dark:text-white">
          Questions <span className="text-accent">fréquentes</span>
        </h2>
        <div className="mt-10 space-y-3">
          {FAQS.map(f => (
            <details key={f.q} className="card-flat group p-0 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer items-center justify-between gap-4 px-6 py-4.5 font-bold py-4">
                {f.q}
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-primary transition-transform group-open:rotate-90 dark:bg-primary-900 dark:text-accent">
                  →
                </span>
              </summary>
              <p className="border-t-2 border-line-light px-6 py-4 text-sm leading-7 text-ink-muted dark:border-line-dark dark:text-ink-dark-muted">
                {f.a}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
