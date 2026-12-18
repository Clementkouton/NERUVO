// ============================================================
// NERUVO — Hub d'icônes unique (style Papicons).
// Source exclusive : `@getpapillon/papicons` (icônes remplies,
// grille 24×24, coins arrondis, `fill = currentColor`).
// Les icônes absentes de Papicons (logos de langages : Python,
// SQL, React…, trophée, flamme…) sont recréées ici en SVG
// maison sur grille 24×24, traits épais (2 px), coins arrondis,
// couleur unie — fidèles au style arrondi et minimaliste de
// Papicons (palette #0A1D56 / #FFA500 via `currentColor`).
// AUCUNE autre bibliothèque d'icônes n'est autorisée.
// ============================================================
import type { ComponentType, CSSProperties } from "react";
import {
  ArrowRight, ArrowLeft, ArrowDown, ArrowUp,
  ChevronRight, ChevronLeft, ChevronUp, ChevronDown,
  ExternalLink, Login, Logout, Home, Menu, Cross, Search, Filter,
  Check, CheckCircle, CrossCircle, AlertCircle, AlertTriangle,
  Info, InfoBox, HelpCircle, Lock, Unlock, Eye, EyeOff, Copy, Trash,
  Download, Upload, Link, Bookmark, Bolt, Sparkles, Lightbulb, Star,
  Heart, Crown, Ghost, Butterfly, TextBubble, Mail, Bell, Newspaper, Emoji,
  Clock, Calendar, Video, Play, Pause, Stop, Camera, Gallery, Folder,
  Archive, Paper, Tag, List, Tasks, Code, Grid, Gears, Palette, ColorTheme,
  Font, Bold, Underline, Accessibility, User, Users, MapPin, Globe,
  GraduationHat, Card, PiggyBank, QrCode, Password, Phone, Wifi,
  Sun, Moon, Sunrise, Apple, Bus, Car, Chair, Metro, Walk, Pen,
} from "@getpapillon/papicons";

/* ================= Papicons — réexports harmonisés ================= */

export {
  // Navigation & flèches
  ArrowRight as IconArrowRight,
  ArrowLeft as IconArrowLeft,
  ArrowDown as IconArrowDown,
  ArrowUp as IconArrowUp,
  ChevronRight as IconChevronRight,
  ChevronLeft as IconChevronLeft,
  ChevronUp as IconChevronUp,
  ChevronDown as IconChevronDown,
  ExternalLink as IconExternalLink,
  Login as IconLogin,
  Logout as IconLogout,
  Home as IconHome,
  Menu as IconMenu,
  Cross as IconX,
  Search as IconSearch,
  Filter as IconFilter,
  // Statut & feedback
  Check as IconCheck,
  CheckCircle as IconCircleCheck,
  CrossCircle as IconCrossCircle,
  AlertCircle as IconAlertCircle,
  AlertTriangle as IconAlertTriangle,
  Info as IconInfo,
  InfoBox as IconInfoBox,
  HelpCircle as IconHelpCircle,
  Lock as IconLock,
  Unlock as IconUnlock,
  Eye as IconEye,
  EyeOff as IconEyeOff,
  Copy as IconCopy,
  Trash as IconTrash,
  Download as IconDownload,
  Upload as IconUpload,
  Link as IconLink,
  Bookmark as IconBookmark,
  Bolt as IconBolt,
  Sparkles as IconSparkles,
  Lightbulb as IconBulb,
  Star as IconStar,
  Heart as IconHeart,
  Crown as IconCrown,
  Ghost as IconGhost,
  Butterfly as IconButterfly,
  // Communication
  TextBubble as IconMessageCircle,
  TextBubble as IconMessages,
  Mail as IconMail,
  Bell as IconBell,
  Newspaper as IconNewspaper,
  Emoji as IconEmoji,
  // Temps & calendrier
  Clock as IconClock,
  Clock as IconClockHour3,
  Calendar as IconCalendarMonth,
  Calendar as IconCalendarEvent,
  Calendar as IconCalendarHeart,
  // Fichiers & médias
  Video as IconVideo,
  Play as IconPlayerPlay,
  Pause as IconPause,
  Stop as IconStop,
  Camera as IconCamera,
  Gallery as IconGallery,
  Folder as IconFolder,
  Archive as IconArchive,
  Paper as IconPaper,
  Tag as IconTag,
  List as IconList,
  Tasks as IconListCheck,
  Code as IconCode,
  Grid as IconGrid,
  // Interface & préférences
  Gears as IconSettings,
  Palette as IconPalette,
  ColorTheme as IconColorTheme,
  Font as IconFont,
  Bold as IconBold,
  Underline as IconUnderline,
  Accessibility as IconAccessibility,
  // Lieux & utilisateurs
  User as IconUser,
  Users as IconUsers,
  MapPin as IconMapPin,
  Globe as IconWorld,
  Globe as IconGlobe,
  GraduationHat as IconSchool,
  Card as IconCreditCard,
  Card as IconCard,
  PiggyBank as IconPiggyBank,
  QrCode as IconQrCode,
  Password as IconPassword,
  Phone as IconPhone,
  Wifi as IconWifi,
  Sun as IconSun,
  Moon as IconMoon,
  Sunrise as IconSunrise,
  // Divers app
  Apple as IconApple,
  Bus as IconBus,
  Car as IconCar,
  Chair as IconChair,
  Metro as IconMetro,
  Walk as IconWalk,
};

export const IconPencil = Pen;


/* ================= Types partagés ================= */

/** Props harmonisées pour TOUTES les icônes de l'application. */
export interface PapiconProps {
  /** Taille en pixels (largeur = hauteur, grille 24×24). */
  size?: number;
  /** Couleur unie (hérite de `currentColor` via les classes texte Tailwind). */
  color?: string;
  /** Opacité 0 → 1. */
  opacity?: number;
  className?: string;
  style?: CSSProperties;
}

export type IconComponent = ComponentType<PapiconProps>;

/* ================= Icônes maison (grille 24×24, style Papicons) ================= */

/** Socle commun des icônes maison : traits épais (2 px), embouts et jonctions arrondis. */
function StrokeIcon({ size = 24, color, opacity = 1, className, style, children }: PapiconProps & { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke={color ?? "currentColor"}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ opacity, ...style }}
      className={className}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

/** Logo de marque : tracé plein (silhouette), mono-couleur via `currentColor`. */
function BrandIcon({ size = 24, color, opacity = 1, className, style, path }: PapiconProps & { path: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={color ?? "currentColor"}
      style={{ opacity, ...style }}
      className={className}
      aria-hidden="true"
    >
      <path d={path} />
    </svg>
  );
}

export function IconTrophy(props: PapiconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M7 4h10v6a5 5 0 0 1-10 0V4z" />
      <path d="M7 6H4.5A1.5 1.5 0 0 0 3 7.5C3 9.5 4.5 11 7 11" />
      <path d="M17 6h2.5A1.5 1.5 0 0 1 21 7.5C21 9.5 19.5 11 17 11" />
      <path d="M12 15v3.5" />
      <path d="M8 21h8" />
    </StrokeIcon>
  );
}

export function IconTarget(props: PapiconProps) {
  return (
    <StrokeIcon {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="12" cy="12" r="1" fill={props.color ?? "currentColor"} stroke="none" />
    </StrokeIcon>
  );
}

export function IconFlame(props: PapiconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
    </StrokeIcon>
  );
}

export function IconRocket(props: PapiconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M12 2.8c2.7 1.7 4.3 4.6 4.3 7.9l-.4 4.3h-7.8L7.7 10.7c0-3.3 1.6-6.2 4.3-7.9z" />
      <circle cx="12" cy="9.5" r="1.7" />
      <path d="M8.1 13.5 5.6 16c-.6 1.1-.8 2.4-.5 3.9 1.6-.4 2.9-1.1 3.9-2.3" />
      <path d="M15.9 13.5 18.4 16c.6 1.1.8 2.4.5 3.9-1.6-.4-2.9-1.1-3.9-2.3" />
      <path d="M10.4 20.2c.4 1 .9 1.6 1.6 2.3.7-.7 1.2-1.3 1.6-2.3" />
    </StrokeIcon>
  );
}

export function IconCertificate(props: PapiconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M4.5 5A1.5 1.5 0 0 1 6 3.5h12A1.5 1.5 0 0 1 19.5 5v9a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 14V5z" />
      <path d="M8 7.5h8" />
      <path d="M8 10.5h5" />
      <circle cx="16" cy="16.8" r="2.6" />
      <path d="m14.4 18.8-1 3.2 2.6-1.5 2.6 1.5-1-3.2" />
    </StrokeIcon>
  );
}

export function IconShieldCheck(props: PapiconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M12 2.6 19.4 5.4v6.1c0 4.7-3.1 8.2-7.4 9.9-4.3-1.7-7.4-5.2-7.4-9.9V5.4L12 2.6z" />
      <path d="m9 11.6 2.2 2.2 4-4.2" />
    </StrokeIcon>
  );
}

export function IconSend(props: PapiconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M20.8 3.7 3.8 10.6c-.6.3-.6 1.1.1 1.3l6.3 2 2 6.3c.2.7 1 .7 1.3.1l6.9-17c.2-.5-.2-.9-.6-.6z" />
      <path d="M10.2 13.9 20.8 3.7" />
    </StrokeIcon>
  );
}

export function IconRotate(props: PapiconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M21 12a9 9 0 1 1-2.64-6.36L21 8" />
      <path d="M21 3v5h-5" />
    </StrokeIcon>
  );
}

export function IconTerminal(props: PapiconProps) {
  return (
    <StrokeIcon {...props}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="1.8" />
      <path d="m7 9 3.5 3L7 15" />
      <path d="M12.5 15H17" />
    </StrokeIcon>
  );
}

export function IconTable(props: PapiconProps) {
  return (
    <StrokeIcon {...props}>
      <rect x="3.5" y="4.5" width="17" height="15" rx="1.8" />
      <path d="M3.5 9.5h17" />
      <path d="M9.5 9.5v10" />
    </StrokeIcon>
  );
}

export function IconStack(props: PapiconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="m12 3.5 8.5 4.5L12 12.5 3.5 8 12 3.5z" />
      <path d="m4.2 12.2 7.8 4.2 7.8-4.2" />
      <path d="m4.2 16.2 7.8 4.2 7.8-4.2" />
    </StrokeIcon>
  );
}

export function IconBook(props: PapiconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M12 6.4C10.5 5 8.4 4.4 5.9 4.4H3.6V19h2.3c2.5 0 4.6.6 6.1 2 1.5-1.4 3.6-2 6.1-2h2.3V4.4h-2.3c-2.5 0-4.6.6-6.1 2z" />
      <path d="M12 6.4V21" />
      <path d="M6.8 8.8h2.7" />
      <path d="M14.5 8.8h2.7" />
    </StrokeIcon>
  );
}

export function IconRobot(props: PapiconProps) {
  return (
    <StrokeIcon {...props}>
      <rect x="5" y="8.5" width="14" height="9.5" rx="2" />
      <path d="M12 8.5V5.6" />
      <circle cx="12" cy="4.4" r="1.1" fill={props.color ?? "currentColor"} stroke="none" />
      <circle cx="9.3" cy="12.5" r="1.1" fill={props.color ?? "currentColor"} stroke="none" />
      <circle cx="14.7" cy="12.5" r="1.1" fill={props.color ?? "currentColor"} stroke="none" />
      <path d="M9.3 15.5h5.4" />
      <path d="M5 12.5H3.2M19 12.5h1.8" />
    </StrokeIcon>
  );
}

export function IconPresentation(props: PapiconProps) {
  return (
    <StrokeIcon {...props}>
      <rect x="3.5" y="4" width="17" height="10" rx="1.5" />
      <path d="M12 1.8V4" />
      <path d="M12 14v2.6" />
      <path d="m8.4 20.4 3.6-3.8 3.6 3.8" />
      <path d="M7 9.5h6" />
    </StrokeIcon>
  );
}

export function IconMathFunction(props: PapiconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M16.8 4.6c-2.2-.5-3.5.7-4 3l-2 9.6c-.4 2-1.4 3-3 2.8" />
      <path d="M7.2 12.2h7.2" />
    </StrokeIcon>
  );
}

export function IconGamepad(props: PapiconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M7 7.8h10a4.6 4.6 0 0 1 4.5 5.6l-.8 3.5a2.6 2.6 0 0 1-4.5 1.2l-1.7-2.1h-5L7.8 18a2.6 2.6 0 0 1-4.5-1.2l-.8-3.5A4.6 4.6 0 0 1 7 7.8z" />
      <path d="M8.1 10.4v3.2" />
      <path d="M6.5 12h3.2" />
      <circle cx="15.6" cy="11" r="1" fill={props.color ?? "currentColor"} stroke="none" />
      <circle cx="17.4" cy="13" r="1" fill={props.color ?? "currentColor"} stroke="none" />
    </StrokeIcon>
  );
}

export function IconDatabase(props: PapiconProps) {
  return (
    <StrokeIcon {...props}>
      <ellipse cx="12" cy="5.6" rx="7.5" ry="2.6" />
      <path d="M4.5 5.6v6.4c0 1.5 3.3 2.7 7.5 2.7s7.5-1.2 7.5-2.7V5.6" />
      <path d="M4.5 12v6.4c0 1.5 3.3 2.7 7.5 2.7s7.5-1.2 7.5-2.7V12" />
    </StrokeIcon>
  );
}

export function IconCpu(props: PapiconProps) {
  return (
    <StrokeIcon {...props}>
      <rect x="6" y="6" width="12" height="12" rx="2" />
      <rect x="10" y="10" width="4" height="4" />
      <path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3" />
    </StrokeIcon>
  );
}

export function IconCoffee(props: PapiconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M4.5 9.5h12v5a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5v-5z" />
      <path d="M16.5 10.5h1.4a2.6 2.6 0 0 1 0 5.2h-1.4" />
      <path d="M8.4 3c-.6.8-.6 1.7 0 2.5" />
      <path d="M12 3c-.6.8-.6 1.7 0 2.5" />
    </StrokeIcon>
  );
}

export function IconChartLine(props: PapiconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M4 3.8v15.7a.8.8 0 0 0 .8.8h15.7" />
      <path d="m7.4 14.6 3.4-3.9 3 2.5 5.2-6" />
    </StrokeIcon>
  );
}

export function IconBrain(props: PapiconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M12 5.6v13" />
      <path d="M12 5.6A3.2 3.2 0 0 0 6.6 7a3.8 3.8 0 0 0-2.1 6.2A3.6 3.6 0 0 0 7 18.9c.6 1.2 1.9 2 3.3 2H12" />
      <path d="M12 5.6A3.2 3.2 0 0 1 17.4 7a3.8 3.8 0 0 1 2.1 6.2 3.6 3.6 0 0 1-2.5 5.7c-.6 1.2-1.9 2-3.3 2H12" />
      <path d="M9 9.6c.8.5 1.2 1.1 1.2 2M15 9.6c-.8.5-1.2 1.1-1.2 2" />
    </StrokeIcon>
  );
}

export function IconAward(props: PapiconProps) {
  return (
    <StrokeIcon {...props}>
      <circle cx="12" cy="8.8" r="5.3" />
      <path d="m8.8 13.2-1.7 7 4.9-2.6 4.9 2.6-1.7-7" />
    </StrokeIcon>
  );
}

export function IconMedal(props: PapiconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="m7.4 3.5 2.4 5.8" />
      <path d="m16.6 3.5-2.4 5.8" />
      <circle cx="12" cy="14.6" r="5.3" />
      <path d="M12 12.2l.9 1.8 2 .3-1.4 1.4.3 2-1.8-1-1.8 1 .3-2-1.4-1.4 2-.3.9-1.8z" />
    </StrokeIcon>
  );
}

export function IconVariable(props: PapiconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M7 5.5c3.4 4.3 6.8 8.7 10 13" />
      <path d="M17 5.5c-3.4 4.3-6.8 8.7-10 13" />
    </StrokeIcon>
  );
}

export function IconRepeat(props: PapiconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="m17 2.5 4 4-4 4" />
      <path d="M3 11.5v-1a4 4 0 0 1 4-4h14" />
      <path d="m7 21.5-4-4 4-4" />
      <path d="M21 12.5v1a4 4 0 0 1-4 4H3" />
    </StrokeIcon>
  );
}

export function IconQuote(props: PapiconProps) {
  return (
    <BrandIcon
      {...props}
      path="M10.7 7.1c-3.1.9-5 3.1-5 6 0 2.4 1.4 4 3.4 4 1.7 0 3-1.3 3-3 0-1.6-1.1-2.8-2.7-2.9.2-1.3 1.1-2.4 2.5-3l-1.2-1.1zm8.5 0c-3.1.9-5 3.1-5 6 0 2.4 1.4 4 3.4 4 1.7 0 3-1.3 3-3 0-1.6-1.1-2.8-2.7-2.9.2-1.3 1.1-2.4 2.5-3l-1.2-1.1z"
    />
  );
}

export function IconMaximize(props: PapiconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M9 3.5H5A1.5 1.5 0 0 0 3.5 5v4" />
      <path d="M15 3.5h4A1.5 1.5 0 0 1 20.5 5v4" />
      <path d="M9 20.5H5A1.5 1.5 0 0 1 3.5 19v-4" />
      <path d="M15 20.5h4a1.5 1.5 0 0 0 1.5-1.5v-4" />
    </StrokeIcon>
  );
}

export function IconMinimize(props: PapiconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M3.5 9H7a1.5 1.5 0 0 0 1.5-1.5V3.5" />
      <path d="M20.5 9H17a1.5 1.5 0 0 1-1.5-1.5V3.5" />
      <path d="M3.5 15H7a1.5 1.5 0 0 1 1.5 1.5v4" />
      <path d="M20.5 15H17a1.5 1.5 0 0 0-1.5 1.5v4" />
    </StrokeIcon>
  );
}

export function IconLoader(props: PapiconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M12 3a9 9 0 1 0 9 9" />
    </StrokeIcon>
  );
}

export function IconMap(props: PapiconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="m9 4.3-5.5 2v13.4l5.5-2 6 2 5.5-2V4.3l-5.5 2-6-2z" />
      <path d="M9 4.3v13.4" />
      <path d="M15 6.3v13.4" />
    </StrokeIcon>
  );
}

export function IconBinary(props: PapiconProps) {
  return (
    <StrokeIcon {...props}>
      <ellipse cx="7.3" cy="12" rx="2.7" ry="5" />
      <path d="m14.6 7.1 2.4-1.6V18.5" />
    </StrokeIcon>
  );
}

export function IconBinaryTree(props: PapiconProps) {
  return (
    <StrokeIcon {...props}>
      <circle cx="12" cy="5.4" r="2.3" />
      <circle cx="6.4" cy="17.6" r="2.3" />
      <circle cx="17.6" cy="17.6" r="2.3" />
      <path d="M10.9 7.1 7.5 15.9" />
      <path d="m13.1 7.1 3.4 8.8" />
    </StrokeIcon>
  );
}

export function IconBug(props: PapiconProps) {
  return (
    <StrokeIcon {...props}>
      <ellipse cx="12" cy="13.8" rx="4.6" ry="5.7" />
      <path d="M9.6 6.6a2.4 2.4 0 0 1 4.8 0" />
      <path d="M9.6 6.6 8.2 4.6M14.4 6.6l1.4-2" />
      <path d="M7.4 11H4.6M7.4 14.5H4.4M7.6 17.8l-2.4 1.4M16.6 11h2.8M16.6 14.5h3M16.4 17.8l2.4 1.4" />
    </StrokeIcon>
  );
}

export function IconAppWindow(props: PapiconProps) {
  return (
    <StrokeIcon {...props}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="1.8" />
      <path d="M3.5 8.2h17" />
      <circle cx="6.3" cy="5.9" r=".4" fill={props.color ?? "currentColor"} stroke="none" />
      <circle cx="8.6" cy="5.9" r=".4" fill={props.color ?? "currentColor"} stroke="none" />
      <path d="M6.8 12h4.4M6.8 15h7.4" />
    </StrokeIcon>
  );
}

/* ================= Logos de langages & marques ================= */

const PATH_PYTHON =
  "M11.858 0c-.978.005-1.913.088-2.736.234C6.7.662 6.26 1.558 6.26 3.21v2.182h5.725v.727H4.111c-1.664 0-3.121 1-3.577 2.903-.526 2.181-.549 3.542 0 5.82.407 1.694 1.379 2.902 3.043 2.902h1.969v-2.616c0-1.89 1.635-3.557 3.576-3.557h5.72c1.591 0 2.862-1.31 2.862-2.91v-5.45c0-1.553-1.309-2.718-2.863-2.977A18 18 0 0 0 11.858 0M8.762 1.755c.591 0 1.074.491 1.074 1.095 0 .601-.483 1.087-1.074 1.087A1.08 1.08 0 0 1 7.688 2.85c0-.604.48-1.095 1.074-1.095m9.656 4.364v2.543c0 1.971-1.671 3.63-3.577 3.63H9.122c-1.566 0-2.862 1.34-2.862 2.91v5.452c0 1.551 1.349 2.464 2.862 2.91 1.813.532 3.55.628 5.72 0 1.44-.418 2.862-1.258 2.862-2.91V18.47h-5.719v-.727h8.582c1.664 0 2.284-1.16 2.862-2.903.598-1.793.573-3.518 0-5.819-.41-1.656-1.196-2.903-2.862-2.903zm-3.216 13.807a1.08 1.08 0 0 1 1.074 1.088c0 .604-.48 1.094-1.074 1.094-.592 0-1.075-.49-1.075-1.094 0-.601.483-1.088 1.075-1.088";

const PATH_JAVASCRIPT =
  "M0 0h24v24H0V0zm22.034 18.276c-.175-1.095-.888-2.015-3.003-2.873-.736-.345-1.554-.585-1.797-1.14-.091-.33-.105-.51-.046-.705.15-.646.915-.84 1.515-.66.39.12.75.42.976.9 1.034-.676 1.034-.676 1.755-1.125-.27-.42-.404-.601-.586-.78-.63-.705-1.469-1.065-2.834-1.034l-.705.089c-.676.165-1.32.525-1.71 1.005-1.14 1.291-.811 3.541.569 4.471 1.365 1.02 3.361 1.244 3.616 2.205.24 1.17-.87 1.545-1.966 1.41-.811-.18-1.26-.586-1.755-1.336l-1.83 1.051c.21.48.45.689.81 1.109 1.74 1.756 6.09 1.666 6.871-1.004.029-.09.24-.705.074-1.65l.046.067zm-8.983-7.245h-2.248c0 1.938-.009 3.864-.009 5.805 0 1.232.063 2.363-.138 2.711-.33.689-1.18.601-1.566.48-.396-.196-.597-.466-.83-.855-.063-.105-.11-.196-.127-.196l-1.825 1.125c.305.63.75 1.172 1.324 1.517.855.51 2.004.675 3.207.405.783-.226 1.458-.691 1.811-1.411.51-.93.402-2.07.397-3.346.012-2.054 0-4.109 0-6.179l.004-.056z";

const PATH_HTML5 =
  "M1.5 0h21l-1.91 21.563L11.977 24l-8.564-2.438L1.5 0zm7.031 9.75l-.232-2.718 10.059.003.23-2.622L5.412 4.41l.698 8.01h9.126l-.326 3.426-2.91.804-2.955-.81-.188-2.11H6.248l.33 4.171L12 19.351l5.379-1.443.744-8.157H8.531z";

const PATH_CSS =
  "M0 0v20.16A3.84 3.84 0 0 0 3.84 24h16.32A3.84 3.84 0 0 0 24 20.16V3.84A3.84 3.84 0 0 0 20.16 0Zm14.256 13.08c1.56 0 2.28 1.08 2.304 2.64h-1.608c.024-.288-.048-.6-.144-.84-.096-.192-.288-.264-.552-.264-.456 0-.696.264-.696.84-.024.576.288.888.768 1.08.72.288 1.608.744 1.92 1.296q.432.648.432 1.656c0 1.608-.912 2.592-2.496 2.592-1.656 0-2.4-1.032-2.424-2.688h1.68c0 .792.264 1.176.792 1.176.264 0 .456-.072.552-.24.192-.312.24-1.176-.048-1.512-.312-.408-.912-.6-1.32-.816q-.828-.396-1.224-.936c-.24-.36-.36-.888-.36-1.536 0-1.44.936-2.472 2.424-2.448m5.4 0c1.584 0 2.304 1.08 2.328 2.64h-1.608c0-.288-.048-.6-.168-.84-.096-.192-.264-.264-.528-.264-.48 0-.72.264-.72.84s.288.888.792 1.08c.696.288 1.608.744 1.92 1.296.264.432.408.984.408 1.656.024 1.608-.888 2.592-2.472 2.592-1.68 0-2.424-1.056-2.448-2.688h1.68c0 .744.264 1.176.792 1.176.264 0 .456-.072.552-.24.216-.312.264-1.176-.048-1.512-.288-.408-.888-.6-1.32-.816-.552-.264-.96-.576-1.2-.936s-.36-.888-.36-1.536c-.024-1.44.912-2.472 2.4-2.448m-11.031.018c.711-.006 1.419.198 1.839.63.432.432.672 1.128.648 1.992H9.336c.024-.456-.096-.792-.432-.96-.312-.144-.768-.048-.888.24-.12.264-.192.576-.168.864v3.504c0 .744.264 1.128.768 1.128a.65.65 0 0 0 .552-.264c.168-.24.192-.552.168-.84h1.776c.096 1.632-.984 2.712-2.568 2.688-1.536 0-2.496-.864-2.472-2.472v-4.032c0-.816.24-1.44.696-1.848.432-.408 1.146-.624 1.857-.63";

const PATH_GIT =
  "M13.09 23.549a1.54 1.54 0 0 1-2.18 0L.451 13.089a1.54 1.54 0 0 1 0-2.179l7.191-7.19 2.733 2.733a1.85 1.85 0 0 0 .964 2.326v6.66a1.849 1.849 0 1 0 1.54 0V8.957l2.508 2.508a1.85 1.85 0 1 0 1.09-1.09l-2.634-2.634a1.85 1.85 0 0 0-2.378-2.377L8.73 2.63 10.91.451a1.54 1.54 0 0 1 2.179 0l10.459 10.46a1.54 1.54 0 0 1 0 2.179z";

const PATH_REACT =
  "M14.23 12.004a2.236 2.236 0 0 1-2.235 2.236 2.236 2.236 0 0 1-2.236-2.236 2.236 2.236 0 0 1 2.235-2.236 2.236 2.236 0 0 1 2.236 2.236zm2.648-10.69c-1.346 0-3.107.96-4.888 2.622-1.78-1.653-3.542-2.602-4.887-2.602-.41 0-.783.093-1.106.278-1.375.793-1.683 3.264-.973 6.365C1.98 8.917 0 10.42 0 12.004c0 1.59 1.99 3.097 5.043 4.03-.704 3.113-.39 5.588.988 6.38.32.187.69.275 1.102.275 1.345 0 3.107-.96 4.888-2.624 1.78 1.654 3.542 2.603 4.887 2.603.41 0 .783-.09 1.106-.275 1.374-.792 1.683-3.263.973-6.365C22.02 15.096 24 13.59 24 12.004c0-1.59-1.99-3.097-5.043-4.032.704-3.11.39-5.587-.988-6.38-.318-.184-.688-.277-1.092-.278zm-.005 1.09v.006c.225 0 .406.044.558.127.666.382.955 1.835.73 3.704-.054.46-.142.945-.25 1.44-.96-.236-2.006-.417-3.107-.534-.66-.905-1.345-1.727-2.035-2.447 1.592-1.48 3.087-2.292 4.105-2.295zm-9.77.02c1.012 0 2.514.808 4.11 2.28-.686.72-1.37 1.537-2.02 2.442-1.107.117-2.154.298-3.113.538-.112-.49-.195-.964-.254-1.42-.23-1.868.054-3.32.714-3.707.19-.09.4-.127.563-.132zm4.882 3.05c.455.468.91.992 1.36 1.564-.44-.02-.89-.034-1.345-.034-.46 0-.915.01-1.36.034.44-.572.895-1.096 1.345-1.565zM12 8.1c.74 0 1.477.034 2.202.093.406.582.802 1.203 1.183 1.86.372.64.71 1.29 1.018 1.946-.308.655-.646 1.31-1.013 1.95-.38.66-.773 1.288-1.18 1.87-.728.063-1.466.098-2.21.098-.74 0-1.477-.035-2.202-.093-.406-.582-.802-1.204-1.183-1.86-.372-.64-.71-1.29-1.018-1.946.303-.657.646-1.313 1.013-1.954.38-.66.773-1.286 1.18-1.868.728-.064 1.466-.098 2.21-.098zm-3.635.254c-.24.377-.48.763-.704 1.16-.225.39-.435.782-.635 1.174-.265-.656-.49-1.31-.676-1.947.64-.15 1.315-.283 2.015-.386zm7.26 0c.695.103 1.365.23 2.006.387-.18.632-.405 1.282-.66 1.933-.2-.39-.41-.783-.64-1.174-.225-.392-.465-.774-.705-1.146zm3.063.675c.484.15.944.317 1.375.498 1.732.74 2.852 1.708 2.852 2.476-.005.768-1.125 1.74-2.857 2.475-.42.18-.88.342-1.355.493-.28-.958-.646-1.956-1.1-2.98.45-1.017.81-2.01 1.085-2.964zm-13.395.004c.278.96.645 1.957 1.1 2.98-.45 1.017-.812 2.01-1.086 2.964-.484-.15-.944-.318-1.37-.5-1.732-.737-2.852-1.706-2.852-2.474 0-.768 1.12-1.742 2.852-2.476.42-.18.88-.342 1.356-.494zm11.678 4.28c.265.657.49 1.312.676 1.948-.64.157-1.316.29-2.016.39.24-.375.48-.762.705-1.158.225-.39.435-.788.636-1.18zm-9.945.02c.2.392.41.783.64 1.175.23.39.465.772.705 1.143-.695-.102-1.365-.23-2.006-.386.18-.63.406-1.282.66-1.933zM17.92 16.32c.112.493.2.968.254 1.423.23 1.868-.054 3.32-.714 3.708-.147.09-.338.128-.563.128-1.012 0-2.514-.807-4.11-2.28.686-.72 1.37-1.536 2.02-2.44 1.107-.118 2.154-.3 3.113-.54zm-11.83.01c.96.234 2.006.415 3.107.532.66.905 1.345 1.727 2.035 2.446-1.595 1.483-3.092 2.295-4.11 2.295-.22-.005-.406-.05-.553-.132-.666-.38-.955-1.834-.73-3.703.054-.46.142-.944.25-1.438zm4.56.64c.44.02.89.034 1.345.034.46 0 .915-.01 1.36-.034-.44.572-.895 1.095-1.345 1.565-.455-.47-.91-.993-1.36-1.565z";

const PATH_NODEJS =
  "M11.998,24c-0.321,0-0.641-0.084-0.922-0.247l-2.936-1.737c-0.438-0.245-0.224-0.332-0.08-0.383 c0.585-0.203,0.703-0.25,1.328-0.604c0.065-0.037,0.151-0.023,0.218,0.017l2.256,1.339c0.082,0.045,0.197,0.045,0.272,0l8.795-5.076 c0.082-0.047,0.134-0.141,0.134-0.238V6.921c0-0.099-0.053-0.192-0.137-0.242l-8.791-5.072c-0.081-0.047-0.189-0.047-0.271,0 L3.075,6.68C2.99,6.729,2.936,6.825,2.936,6.921v10.15c0,0.097,0.054,0.189,0.139,0.235l2.409,1.392 c1.307,0.654,2.108-0.116,2.108-0.89V7.787c0-0.142,0.114-0.253,0.256-0.253h1.115c0.139,0,0.255,0.112,0.255,0.253v10.021 c0,1.745-0.95,2.745-2.604,2.745c-0.508,0-0.909,0-2.026-0.551L2.28,18.675c-0.57-0.329-0.922-0.945-0.922-1.604V6.921 c0-0.659,0.353-1.275,0.922-1.603l8.795-5.082c0.557-0.315,1.296-0.315,1.848,0l8.794,5.082c0.57,0.329,0.924,0.944,0.924,1.603 v10.15c0,0.659-0.354,1.273-0.924,1.604l-8.794,5.078C12.643,23.916,12.324,24,11.998,24z M19.099,13.993 c0-1.9-1.284-2.406-3.987-2.763c-2.731-0.361-3.009-0.548-3.009-1.187c0-0.528,0.235-1.233,2.258-1.233 c1.807,0,2.473,0.389,2.747,1.607c0.024,0.115,0.129,0.199,0.247,0.199h1.141c0.071,0,0.138-0.031,0.186-0.081 c0.048-0.054,0.074-0.123,0.067-0.196c-0.177-2.098-1.571-3.076-4.388-3.076c-2.508,0-4.004,1.058-4.004,2.833 c0,1.925,1.488,2.457,3.895,2.695c2.88,0.282,3.103,0.703,3.103,1.269c0,0.983-0.789,1.402-2.642,1.402 c-2.327,0-2.839-0.584-3.011-1.742c-0.02-0.124-0.126-0.215-0.253-0.215h-1.137c-0.141,0-0.254,0.112-0.254,0.253 c0,1.482,0.806,3.248,4.655,3.248C17.501,17.007,19.099,15.91,19.099,13.993z";

const PATH_GITHUB =
  "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12";

const PATH_YOUTUBE =
  "M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z";

const PATH_CPP =
  "M22.394 6c-.167-.29-.398-.543-.652-.69L12.926.22c-.509-.294-1.34-.294-1.848 0L2.26 5.31c-.508.293-.923 1.013-.923 1.6v10.18c0 .294.104.62.271.91.167.29.398.543.652.69l8.816 5.09c.508.293 1.34.293 1.848 0l8.816-5.09c.254-.147.485-.4.652-.69.167-.29.27-.616.27-.91V6.91c.003-.294-.1-.62-.268-.91zM12 19.11c-3.92 0-7.109-3.19-7.109-7.11 0-3.92 3.19-7.11 7.11-7.11a7.133 7.133 0 016.156 3.553l-3.076 1.78a3.567 3.567 0 00-3.08-1.78A3.56 3.56 0 008.444 12 3.56 3.56 0 0012 15.555a3.57 3.57 0 003.08-1.778l3.078 1.78A7.135 7.135 0 0112 19.11zm7.11-6.715h-.79v.79h-.79v-.79h-.79v-.79h.79v-.79h.79v.79h.79zm2.962 0h-.79v.79h-.79v-.79h-.79v-.79h.79v-.79h.79v.79h.79z";

export function IconBrandPython(props: PapiconProps) {
  return <BrandIcon {...props} path={PATH_PYTHON} />;
}
export function IconBrandJavascript(props: PapiconProps) {
  return <BrandIcon {...props} path={PATH_JAVASCRIPT} />;
}
export function IconBrandHtml5(props: PapiconProps) {
  return <BrandIcon {...props} path={PATH_HTML5} />;
}
export function IconBrandCss3(props: PapiconProps) {
  return <BrandIcon {...props} path={PATH_CSS} />;
}
export function IconBrandGit(props: PapiconProps) {
  return <BrandIcon {...props} path={PATH_GIT} />;
}
export function IconBrandReact(props: PapiconProps) {
  return <BrandIcon {...props} path={PATH_REACT} />;
}
export function IconBrandNodejs(props: PapiconProps) {
  return <BrandIcon {...props} path={PATH_NODEJS} />;
}
export function IconBrandGithub(props: PapiconProps) {
  return <BrandIcon {...props} path={PATH_GITHUB} />;
}
export function IconBrandYoutube(props: PapiconProps) {
  return <BrandIcon {...props} path={PATH_YOUTUBE} />;
}
export function IconBrandCpp(props: PapiconProps) {
  return <BrandIcon {...props} path={PATH_CPP} />;
}

/* ================= Alias de compatibilité (noms historiques de l'app) ================= */

export const IconTerminal2 = IconTerminal;
export const IconStack2 = IconStack;
export const IconBook2 = IconBook;
export const IconMenu2 = Menu;
export const IconLoader2 = IconLoader;
export const IconLayoutDashboard = Home;
export const IconMoonStars = Moon;
export const IconLayout = Grid;
export const IconDeviceGamepad = IconGamepad;

/* ================= Carte Prisma → composant (CourseIcon) ================= */

const MAP: Record<string, IconComponent> = {
  python: IconBrandPython,
  "brand-python": IconBrandPython,
  html: IconBrandHtml5,
  "brand-html5": IconBrandHtml5,
  css: IconBrandCss3,
  "brand-css3": IconBrandCss3,
  javascript: IconBrandJavascript,
  js: IconBrandJavascript,
  "brand-javascript": IconBrandJavascript,
  "brand-js": IconBrandJavascript,
  git: IconBrandGit,
  "brand-git": IconBrandGit,
  sql: IconDatabase,
  database: IconDatabase,
  react: IconBrandReact,
  "brand-react": IconBrandReact,
  "brand-nodejs": IconBrandNodejs,
  nodejs: IconBrandNodejs,
  "brand-github": IconBrandGithub,
  "command-line": IconTerminal,
  "terminal-2": IconTerminal,
  binary: IconBinary,
  "binary-tree": IconBinaryTree,
  "math-function": IconMathFunction,
  code: Code,
  "arrow-forward": ArrowRight,
  palette: Palette,
  sparkles: Sparkles,
  java: IconCoffee,
  "brand-java": IconCoffee,
  "brand-cpp": IconBrandCpp,
  cpp: IconBrandCpp,
  csharp: Code,
  "brand-csharp": Code,
  lua: Moon,
  moon: Moon,
  phaser: IconGamepad,
  "device-gamepad": IconGamepad,
  pandas: IconTable,
  table: IconTable,
  "machine-learning": IconBrain,
  brain: IconBrain,
  matplotlib: IconChartLine,
  "chart-line": IconChartLine,
  "github-copilot": IconRobot,
  robot: IconRobot,
  "ui-ux-design": Grid,
  layout: Grid,
  book: IconBook,
  "book-open": IconBook,
  "gen-ai": Sparkles,
};

/** Icône d'un parcours / chapitre (clé `iconName` du catalogue Prisma).
 *  Normalise les anciens noms préfixés `ti-` (ex. `ti-brand-python`). */
export function CourseIcon({ name, size = 24, className }: { name: string; size?: number; className?: string }) {
  const key = name.trim().toLowerCase().replace(/^ti-/, "");
  const Icon = MAP[key] ?? Code;
  return <Icon size={size} className={className} />;
}
