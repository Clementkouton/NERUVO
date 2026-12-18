// ============================================================
// NERUVO — Assets logo embarqués (SVG programmatique).
// Les PNG binaires ne sont pas commités (API GitHub = texte seul).
// Ces constantes servent des logos SVG nets à tous les formats via
// les route handlers src/app/images/<fichier>/route.ts.
// Si tu déposes les PNG originaux dans public/images/, ils prennent
// le dessus automatiquement (public/ a priorité sur les routes).
// Charte : Bleu Nuit #0A1D56 · Jaune Ambré #FFA500 · zéro dégradé.
// ============================================================

const NAVY = "#0A1D56";
const AMBER = "#FFA500";
const WHITE = "#FFFFFF";

/** Graduation cap NERUVO (marque seule). */
function capSvg(fill: string, bg = "none"): string {
  const bgRect = bg === "none" ? "" : `<rect width="128" height="128" rx="24" fill="${bg}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">${bgRect}<g fill="${fill}"><path d="M64 30 L14 52 L64 74 L104 56 L104 82 L112 82 L112 52 Z"/><path d="M34 62 L34 84 Q64 100 94 84 L94 62 L64 76 Z" opacity="0.85"/><rect x="98" y="52" width="6" height="30" rx="3"/><circle cx="101" cy="86" r="5"/></g></svg>`;
}

/** Logo complet : cap + wordmark NERUVO. */
function fullLogoSvg(textColor: string, dotColor: string, capColor: string, bg: string): string {
  const bgRect = bg === "none" ? "" : `<rect width="384" height="100" rx="0" fill="${bg}"/>`;
  const cap = capSvg(capColor).replace('viewBox="0 0 128 128"', 'viewBox="0 0 128 128" x="0" y="-4" width="96" height="96"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 100">${bgRect}<g transform="translate(2,2) scale(0.78)">${capSvg(capColor)}</g><text x="86" y="66" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="38" letter-spacing="2" fill="${textColor}">NERUVO<tspan fill="${dotColor}">.</tspan></text></svg>`;
}

/** Logo pour fonds clairs : texte navy, point ambre, cap navy. */
export const LOGO_LIGHT_SVG = fullLogoSvg(NAVY, AMBER, NAVY, "none");

/** Logo pour fonds navy : texte blanc, point ambre, cap ambre. */
export const LOGO_DARK_SVG = fullLogoSvg(WHITE, AMBER, AMBER, "none");

/** Marque seule (favicon) : cap ambre sur fond navy arrondi. */
export const ICON_MARK_SVG = capSvg(AMBER, NAVY);
