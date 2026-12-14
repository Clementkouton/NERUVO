// Mapping iconName (Prisma) → composant Tabler. Icônes exclusives Tabler.
import type { ComponentType } from "react";
import {
  IconBrandPython, IconBrandHtml5, IconBrandCss3, IconBrandJavascript, IconBrandGit,
  IconBrandReact, IconBrandNodejs, IconBrandGithub, IconDatabase, IconCode, IconBinary,
  IconBinaryTree, IconMathFunction, IconTerminal2, IconPalette, IconSparkles, IconArrowForward,
  IconTable, IconBrain, IconChartLine, IconRobot, IconMoonStars, IconDeviceGamepad, IconCoffee,
  IconBook, IconLayout,
} from "@tabler/icons-react";

type IconComponent = ComponentType<{ size?: number | string; stroke?: number; className?: string }>;

const MAP: Record<string, IconComponent> = {
  python: IconBrandPython,
  html: IconBrandHtml5,
  css: IconBrandCss3,
  javascript: IconBrandJavascript,
  js: IconBrandJavascript,
  git: IconBrandGit,
  "brand-git": IconBrandGit,
  sql: IconDatabase,
  database: IconDatabase,
  react: IconBrandReact,
  "brand-react": IconBrandReact,
  "brand-nodejs": IconBrandNodejs,
  nodejs: IconBrandNodejs,
  "brand-github": IconBrandGithub,
  "command-line": IconTerminal2,
  "terminal-2": IconTerminal2,
  binary: IconBinary,
  "binary-tree": IconBinaryTree,
  "math-function": IconMathFunction,
  code: IconCode,
  "arrow-forward": IconArrowForward,
  palette: IconPalette,
  sparkles: IconSparkles,
  java: IconCoffee,
  "brand-java": IconCoffee,
  "brand-cpp": IconCode,
  cpp: IconCode,
  csharp: IconCode,
  "brand-csharp": IconCode,
  lua: IconMoonStars,
  moon: IconMoonStars,
  phaser: IconDeviceGamepad,
  "device-gamepad": IconDeviceGamepad,
  pandas: IconTable,
  table: IconTable,
  "machine-learning": IconBrain,
  brain: IconBrain,
  matplotlib: IconChartLine,
  "chart-line": IconChartLine,
  "github-copilot": IconRobot,
  robot: IconRobot,
  "ui-ux-design": IconLayout,
  layout: IconLayout,
  book: IconBook,
  "book-open": IconBook,
  "gen-ai": IconSparkles,
};

export function CourseIcon({ name, size = 24, className }: { name: string; size?: number; className?: string }) {
  const Icon = MAP[name] ?? IconCode;
  return <Icon size={size} stroke={1.8} className={className} />;
}

export { IconTrophy, IconPencil, IconFlame, IconBolt, IconAward, IconCrown, IconTarget, IconRocket, IconCertificate, IconSchool, IconStar, IconUsers, IconCircleCheck, IconLock, IconBulb, IconArrowRight, IconArrowLeft, IconPlayerPlay, IconCalendarEvent, IconShieldCheck, IconMessageCircle, IconSparkles, IconCheck, IconBook2, IconClock, IconStack2, IconVideo, IconListCheck } from "@tabler/icons-react";
