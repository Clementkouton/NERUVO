// ============================================================
// NERUVO — Vérification des défis /practice (partagée client+serveur)
// Chaque pattern est testé sur la réponse brute, en majuscules et en
// minuscules → insensible à la casse sans inline flags (inconnus de
// RegExp en JavaScript).
// ============================================================
import type { PracticeExercise } from "@/data/practice";

/** Retourne le statut de chaque critère du défi, dans l'ordre des patterns. */
export function checkPractice(ex: PracticeExercise, answer: string): boolean[] {
  const variants = [answer, answer.toUpperCase(), answer.toLowerCase()];
  return ex.patterns.map(p =>
    variants.some(v => {
      try {
        return new RegExp(p).test(v);
      } catch {
        return false; // pattern invalide → critère non satisfait
      }
    })
  );
}
