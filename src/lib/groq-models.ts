// ============================================================
// NERUVO — Registre des modèles Groq du Mentor IA
// `llama-3.3-70b-versatile` est déprécié chez Groq (404
// model_not_found) : le modèle par défaut est désormais
// openai/gpt-oss-120b, avec chaîne de repli automatique.
// ============================================================

export interface GroqModelOption {
  /** Identifiant exact attendu par l'API Groq. */
  id: string;
  /** Libellé court affiché dans le sélecteur du panneau Mentor. */
  label: string;
  /** Description d'une ligne (tooltip du sélecteur). */
  hint: string;
}

/** Modèles disponibles dans le sélecteur du Mentor IA (ordre = priorité). */
export const GROQ_MODELS: readonly GroqModelOption[] = [
  { id: "openai/gpt-oss-120b", label: "GPT-OSS 120B", hint: "Modèle principal — le plus capable" },
  { id: "openai/gpt-oss-20b", label: "GPT-OSS 20B", hint: "Repli rapide et léger" },
  { id: "qwen/qwen3.6-27b", label: "Qwen3 27B", hint: "Repli final si les GPT-OSS sont saturés" },
] as const;

export const DEFAULT_GROQ_MODEL = "openai/gpt-oss-120b";

/** Identifiants valides (permet d'utiliser GROQ_MODEL d'une version antérieure). */
const KNOWN_IDS = new Set<string>([...GROQ_MODELS.map(m => m.id), "llama-3.3-70b-versatile"]);

/**
 * Résout le modèle demandé : valeur d'environnement, choix du client,
 * ou défaut. Une valeur inconnue retombe sur openai/gpt-oss-120b.
 */
export function resolveGroqModel(requested?: string | null): string {
  const candidate = (requested ?? process.env.GROQ_MODEL ?? DEFAULT_GROQ_MODEL).trim();
  if (candidate && KNOWN_IDS.has(candidate)) return candidate;
  return DEFAULT_GROQ_MODEL;
}

/** Libellé humain d'un identifiant de modèle (affichage header Mentor). */
export function groqModelLabel(id: string): string {
  return GROQ_MODELS.find(m => m.id === id)?.label ?? id;
}

/**
 * Chaîne de repli : modèle choisi d'abord, puis les autres dans l'ordre
 * du registre. Utilisée quand Groq renvoie 404 (modèle retiré) ou 429
 * (quota/saturation) sur le modèle principal.
 */
export function groqModelFallbackChain(selected: string): string[] {
  const rest = GROQ_MODELS.map(m => m.id).filter(id => id !== selected);
  return [selected, ...rest];
}
