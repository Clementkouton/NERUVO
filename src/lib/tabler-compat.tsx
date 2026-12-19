// ============================================================
// NERUVO — Compat temporaire @tabler/icons-react → hub Papicons.
// RÔLE : débloquer le build Vercel (« Module not found:
// @tabler/icons-react ») pendant la migration progressive des
// imports vers @/lib/icons. AUCUNE bibliothèque Tabler n'est
// installée : ce module réexporte UNIQUEMENT le hub Papicons
// (@/lib/icons, source @getpapillon/papicons). Le typage tolère
// les props héritées de Tabler (stroke…) pour les fichiers pas
// encore migrés ; elles sont ignorées à l'exécution.
// À SUPPRIMER une fois la migration des 29 fichiers terminée
// (scripts/migrate-icons.mjs) et l'alias tsconfig retiré.
// ============================================================
import type { ComponentType, CSSProperties } from "react";
import * as Hub from "@/lib/icons";

/** Props Tabler historiques tolérées puis ignorées à l'exécution. */
export type TablerIconProps = {
  size?: number;
  color?: string;
  opacity?: number;
  className?: string;
  style?: CSSProperties;
  stroke?: number | string;
  strokeWidth?: number | string;
  strokeLinecap?: string;
  strokeDasharray?: string;
};

export type TablerIcon = ComponentType<TablerIconProps>;

const hub = Hub as unknown as Record<string, TablerIcon>;
export const IconAlertTriangle = hub.IconAlertTriangle;
export const IconAppWindow = hub.IconAppWindow;
export const IconArrowLeft = hub.IconArrowLeft;
export const IconArrowRight = hub.IconArrowRight;
export const IconAward = hub.IconAward;
export const IconBolt = hub.IconBolt;
export const IconBook2 = hub.IconBook2;
export const IconBrandYoutube = hub.IconBrandYoutube;
export const IconBug = hub.IconBug;
export const IconBulb = hub.IconBulb;
export const IconCalendarEvent = hub.IconCalendarEvent;
export const IconCalendarHeart = hub.IconCalendarHeart;
export const IconCalendarMonth = hub.IconCalendarMonth;
export const IconCertificate = hub.IconCertificate;
export const IconCheck = hub.IconCheck;
export const IconChevronDown = hub.IconChevronDown;
export const IconCircleCheck = hub.IconCircleCheck;
export const IconClock = hub.IconClock;
export const IconClockHour3 = hub.IconClockHour3;
export const IconCode = hub.IconCode;
export const IconCopy = hub.IconCopy;
export const IconCpu = hub.IconCpu;
export const IconCreditCard = hub.IconCreditCard;
export const IconCrown = hub.IconCrown;
export const IconEye = hub.IconEye;
export const IconFlame = hub.IconFlame;
export const IconListCheck = hub.IconListCheck;
export const IconLoader2 = hub.IconLoader2;
export const IconLock = hub.IconLock;
export const IconLogin = hub.IconLogin;
export const IconMap = hub.IconMap;
export const IconMathFunction = hub.IconMathFunction;
export const IconMaximize = hub.IconMaximize;
export const IconMedal = hub.IconMedal;
export const IconMessageCircle = hub.IconMessageCircle;
export const IconMessages = hub.IconMessages;
export const IconMinimize = hub.IconMinimize;
export const IconPlayerPlay = hub.IconPlayerPlay;
export const IconPresentation = hub.IconPresentation;
export const IconQuote = hub.IconQuote;
export const IconRepeat = hub.IconRepeat;
export const IconRobot = hub.IconRobot;
export const IconRocket = hub.IconRocket;
export const IconRotate = hub.IconRotate;
export const IconSchool = hub.IconSchool;
export const IconSearch = hub.IconSearch;
export const IconSend = hub.IconSend;
export const IconSettings = hub.IconSettings;
export const IconShieldCheck = hub.IconShieldCheck;
export const IconSparkles = hub.IconSparkles;
export const IconTable = hub.IconTable;
export const IconTarget = hub.IconTarget;
export const IconTerminal2 = hub.IconTerminal2;
export const IconTrophy = hub.IconTrophy;
export const IconUser = hub.IconUser;
export const IconVariable = hub.IconVariable;
export const IconVideo = hub.IconVideo;
export const IconWorld = hub.IconWorld;
export const IconX = hub.IconX;
