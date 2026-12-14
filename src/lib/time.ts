// ============================================================
// NERUVO — Utilitaires de temps : libellés relatifs en français.
// Appelés CÔTÉ SERVEUR (pages RSC) puis passés en props aux
// composants clients : aucun décalage d'hydratation possible.
// ============================================================

const MIN = 60_000;
const HOUR = 3_600_000;
const DAY = 86_400_000;

const MONTHS = [
  "janv.", "févr.", "mars", "avr.", "mai", "juin",
  "juil.", "août", "sept.", "oct.", "nov.", "déc.",
];

/** « à l'instant », « il y a 3 min », « il y a 5 h », « il y a 2 j », sinon « le 12 déc. » */
export function timeAgo(date: Date, now = new Date()): string {
  const diff = now.getTime() - date.getTime();
  if (diff < MIN) return "à l'instant";
  if (diff < HOUR) return `il y a ${Math.floor(diff / MIN)} min`;
  if (diff < DAY) return `il y a ${Math.floor(diff / HOUR)} h`;
  if (diff < 7 * DAY) return `il y a ${Math.floor(diff / DAY)} j`;
  return `le ${date.getDate()} ${MONTHS[date.getMonth()]}`;
}

/** Date longue : « 12 déc. 2026 » */
export function formatDate(date: Date): string {
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

/** Clé de mois : "2026-12" */
export function monthKey(now = new Date()): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}
