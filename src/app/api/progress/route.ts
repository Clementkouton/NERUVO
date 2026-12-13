// POST /api/progress — valider une leçon : XP, niveau, streak, badges,
// certificat de fin de parcours. Idempotent (pas de double XP).
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionFromRequest } from "@/lib/session";
import { lvlOf, nextStreak } from "@/lib/xp";
import { generateVerificationCode } from "@/lib/certificate";
import { sendCertificateEmail } from "@/lib/mailer";

export const runtime = "nodejs";

const schema = z.object({
  courseSlug: z.string().trim().min(1),
  lessonSlug: z.string().trim().min(1),
  code: z.string().max(20_000).optional(),
});

export async function POST(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Requête invalide" }, { status: 400 });
  const { courseSlug, lessonSlug, code } = parsed.data;

  const lesson = await prisma.lesson.findFirst({
    where: { slug: lessonSlug, chapter: { course: { slug: courseSlug } } },
    include: { chapter: { include: { course: true } } },
  });
  if (!lesson) return NextResponse.json({ error: "Leçon introuvable" }, { status: 404 });

  const user = await prisma.user.findUnique({ where: { id: session.id } });
  if (!user) return NextResponse.json({ error: "Utilisateur introuvable" }, { status: 404 });

  // Paywall serveur : leçon ou chapitre PRO → compte Pro requis (non expiré)
  const needsPro = lesson.isProOnly || lesson.chapter.isProOnly;
  const proActive = user.isPro && (!user.proExpiresAt || user.proExpiresAt > new Date());
  if (needsPro && !proActive) {
    return NextResponse.json({ error: "Contenu PRO — passe NERUVO Pro pour débloquer.", pro: true }, { status: 402 });
  }

  const existing = await prisma.userProgress.findUnique({
    where: { userId_lessonId: { userId: user.id, lessonId: lesson.id } },
  });
  const already = Boolean(existing?.completed);
  let xpGained = 0;

  // Streak : idempotent le même jour
  const { streak, lastActiveAt } = nextStreak(user.streak, user.lastActiveAt);

  if (!already) {
    xpGained = lesson.xpReward;
    await prisma.userProgress.upsert({
      where: { userId_lessonId: { userId: user.id, lessonId: lesson.id } },
      update: { completed: true, submittedCode: code ?? null, completedAt: new Date() },
      create: { userId: user.id, lessonId: lesson.id, completed: true, submittedCode: code ?? null, completedAt: new Date() },
    });
  } else if (existing && code && code !== existing.submittedCode) {
    await prisma.userProgress.update({ where: { id: existing.id }, data: { submittedCode: code } });
  }

  const newXp = user.xp + xpGained;
  const newLevel = lvlOf(newXp);
  await prisma.user.update({
    where: { id: user.id },
    data: { xp: newXp, level: newLevel, streak, lastActiveAt },
  });

  // ----- Badges -----
  const completedCount = await prisma.userProgress.count({ where: { userId: user.id, completed: true } });
  const badgeRules: { code: string; earned: boolean }[] = [
    { code: "premier-code", earned: completedCount >= 1 },
    { code: "cent-xp", earned: newXp >= 100 },
    { code: "mille-xp", earned: newXp >= 1000 },
    { code: "serie-7", earned: streak >= 7 },
    { code: "python-master", earned: await courseCompleted(user.id, "python") },
    { code: "web-craft", earned: (await courseCompleted(user.id, "html")) && (await courseCompleted(user.id, "css")) },
    { code: "sql-ninja", earned: await courseCompleted(user.id, "sql") },
    { code: "mentor-friend", earned: (await prisma.mentorRequest.count({ where: { userId: user.id } })) >= 5 },
    { code: "pro-user", earned: proActive },
  ];
  const newBadges: string[] = [];
  for (const rule of badgeRules.filter(b => b.earned)) {
    const badge = await prisma.badge.findUnique({ where: { code: rule.code } });
    if (!badge) continue;
    const created = await prisma.userBadge
      .create({ data: { userId: user.id, badgeId: badge.id } })
      .catch(() => null); // déjà possédé (@@unique) → null
    if (created) newBadges.push(badge.name);
  }

  // ----- Certificat de fin de parcours -----
  let certificateCode: string | null = null;
  if (!already && (await courseCompleted(user.id, lesson.chapter.course.slug))) {
    const certExists = await prisma.certificate.findUnique({
      where: { userId_courseId: { userId: user.id, courseId: lesson.chapter.course.id } },
    });
    if (!certExists) {
      // Code unique : réessaie en cas de collision d'aléatoire
      for (let i = 0; i < 5 && !certificateCode; i++) {
        try {
          const created = await prisma.certificate.create({
            data: { userId: user.id, courseId: lesson.chapter.course.id, verificationCode: generateVerificationCode() },
          });
          certificateCode = created.verificationCode;
          const certified = await prisma.badge.findUnique({ where: { code: "certified" } });
          if (certified) {
            await prisma.userBadge.create({ data: { userId: user.id, badgeId: certified.id } }).catch(() => null);
          }
          if (certificateCode) {
            sendCertificateEmail(
              user.email, user.name, lesson.chapter.course.title,
              `${(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(/\/$/, "")}/verify/${certificateCode}`
            ).catch(err => console.error("Email certificat échoué :", err));
          }
        } catch {
          /* collision d'aléatoire : retry */
        }
      }
    }
  }

  return NextResponse.json({
    already,
    xpGained,
    xp: newXp,
    level: newLevel,
    levelUp: newLevel > user.level,
    streak,
    newBadges,
    certificateCode,
  });
}

async function courseCompleted(userId: string, courseSlug: string): Promise<boolean> {
  const course = await prisma.course.findUnique({
    where: { slug: courseSlug },
    include: { chapters: { include: { lessons: { select: { id: true } } } } },
  });
  if (!course) return false;
  const lessonIds = course.chapters.flatMap(c => c.lessons.map(l => l.id));
  if (!lessonIds.length) return false;
  const done = await prisma.userProgress.count({
    where: { userId, completed: true, lessonId: { in: lessonIds } },
  });
  return done >= lessonIds.length;
}
