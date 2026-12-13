"use client";

// ============================================================
// BuildRunner — ouvre un projet guidé dans l'IDE 3 colonnes en
// « mode projet ». La validation se fait dans le navigateur
// (moteurs Pyodide / iframe / sql.js) et l'XP bonus (+50) est
// crédité via /api/bonus/complete avec re-vérification serveur.
// ============================================================
import { LessonView } from "@/components/learn/lesson-view";
import type { LessonValidationRules } from "@/lib/validate";
import type { LessonDTO } from "@/types/auth";

export interface BuildDTO {
  slug: string;
  title: string;
  language: string;
  difficulty: string;
  description: string;
  instructionsMarkdown: string;
  starterCode: string;
  solutionCode: string;
  validationRules: LessonValidationRules;
  hints: string[];
  execEngine: string;
  xp: number;
}

export function BuildRunner({ build, completed, userName }: { build: BuildDTO; completed: boolean; userName: string }) {
  const lesson: LessonDTO = {
    id: `build-${build.slug}`,
    slug: build.slug,
    title: build.title,
    contentMarkdown: build.instructionsMarkdown,
    instructionsMarkdown: build.instructionsMarkdown,
    starterCode: build.starterCode,
    solutionCode: build.solutionCode,
    validationRules: build.validationRules,
    hints: build.hints,
    execEngine: build.execEngine,
    xpReward: build.xp,
    isProOnly: false,
    order: 0,
    chapterSlug: build.slug,
    chapterTitle: "Projet guidé",
    courseSlug: "builds",
    courseTitle: "Projets guidés",
    courseLanguage: build.language,
  };

  async function submitOverride(code: string, passed: boolean) {
    try {
      const res = await fetch("/api/bonus/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "build", refSlug: build.slug, code, passed }),
      });
      const data = await res.json();
      if (!res.ok) return { error: data.error ?? "Validation impossible" };
      return data as {
        already: boolean;
        xpGained: number;
        xp: number;
        level: number;
        levelUp: boolean;
        streak: number;
        newBadges: string[];
        certificateCode?: string | null;
      };
    } catch {
      return { error: "Réseau indisponible — XP non crédités." };
    }
  }

  return (
    <LessonView
      lesson={lesson}
      prevHref="/builds"
      nextHref={null}
      completed={completed}
      isPro
      userName={userName}
      submitOverride={submitOverride}
    />
  );
}
