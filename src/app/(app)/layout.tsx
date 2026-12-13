// ============================================================
// Route group (app) — espace authentifié avec App Shell Finexy
// (sidebar w-64 + topbar h-16). Les URL restent identiques :
// /dashboard, /courses, /certificates, /practice, /builds,
// /leaderboard, /settings.
// ============================================================
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { AppShell, type SearchEntry, type ShellUser } from "@/components/layout/app-shell";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/login?next=/dashboard");

  const user = await prisma.user.findUnique({
    where: { id: session.id },
    select: { id: true, email: true, name: true, username: true, isPro: true, proExpiresAt: true, xp: true, level: true, streak: true },
  });
  if (!user) redirect("/login");

  const isProActive = user.isPro && (!user.proExpiresAt || user.proExpiresAt > new Date());

  // Index de recherche rapide (cours + leçons, titres uniquement).
  const courses = await prisma.course.findMany({
    where: { isPublished: true },
    orderBy: { order: "asc" },
    select: {
      slug: true, title: true, language: true,
      chapters: { orderBy: { order: "asc" }, select: { lessons: { orderBy: { order: "asc" }, select: { slug: true, title: true } } } },
    },
  });
  const searchIndex: SearchEntry[] = [];
  for (const c of courses) {
    searchIndex.push({ title: c.title, href: `/courses/${c.slug}`, kind: "course", language: c.language });
    for (const ch of c.chapters) {
      for (const l of ch.lessons) {
        searchIndex.push({ title: l.title, href: `/learn/${c.slug}/${l.slug}`, kind: "lesson", language: c.language });
      }
    }
  }

  const shellUser: ShellUser = {
    id: user.id,
    email: user.email,
    name: user.name,
    username: user.username,
    isPro: user.isPro,
    isProActive,
    xp: user.xp,
    level: user.level,
    streak: user.streak,
  };

  return (
    <AppShell user={shellUser} searchIndex={searchIndex}>
      {children}
    </AppShell>
  );
}
