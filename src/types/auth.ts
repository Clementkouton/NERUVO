// Types partagés — sessions et DTO de cours
import type { LessonValidationRules } from "@/lib/validate";

export interface SessionPayload {
  id: string;
  email: string;
  name: string;
  username: string;
  isPro: boolean;
}

export interface LessonDTO {
  id: string;
  slug: string;
  title: string;
  contentMarkdown: string;
  instructionsMarkdown: string;
  starterCode: string;
  solutionCode: string;
  validationRules: LessonValidationRules;
  hints: string[];
  execEngine: string;
  xpReward: number;
  isProOnly: boolean;
  order: number;
  chapterSlug: string;
  chapterTitle: string;
  courseSlug: string;
  courseTitle: string;
  courseLanguage: string;
}

export interface CourseDTO {
  id: string;
  slug: string;
  title: string;
  description: string;
  language: string;
  difficulty: string;
  iconName: string;
  order: number;
  chapters: {
    id: string;
    slug: string;
    title: string;
    description: string;
    order: number;
    isProOnly: boolean;
    lessons: { id: string; slug: string; title: string; xpReward: number; isProOnly: boolean; order: number; completed: boolean }[];
  }[];
  totalLessons: number;
  completedLessons: number;
}
