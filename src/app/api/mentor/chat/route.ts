// ============================================================
// NERUVO — API Mentor IA Groq en streaming (SSE)
// Audit v2 : session JWT maison (getSessionFromRequest), quota via
// MentorRequest en PostgreSQL, gestion d'absence de GROQ_API_KEY,
// prompt socratique strict (jamais la solution complète).
// ============================================================
import { NextRequest } from "next/server";
import { z } from "zod";
import Groq from "groq-sdk";
import { prisma } from "@/lib/prisma";
import { getSessionFromRequest } from "@/lib/session";
import { resolveGroqModel, groqModelFallbackChain, groqModelLabel } from "@/lib/groq-models";

export const runtime = "nodejs";

const SYSTEM_PROMPT = `Tu es le Mentor IA officiel de NERUVO. Tu accompagnes l'apprenant avec bienveillance, clarté et concision, en français.
RÈGLE D'OR : Ne donne JAMAIS la solution complète prête à copier-coller.
Analyse le code actuel de l'élève et son erreur, explique le concept simplement avec une analogie concrète, pointe la ligne ou la logique qui pose problème, et pose une question courte pour l'aider à trouver lui-même la correction.
Maximum 120 mots par réponse.`;

const schema = z.object({
  courseSlug: z.string(),
  chapterSlug: z.string(),
  lessonSlug: z.string(),
  currentCode: z.string().max(20_000).default(""),
  lastOutput: z.string().max(4_000).default(""),
  model: z.string().max(80).optional(),
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(4_000) }))
    .max(12)
    .default([]),
});

const FREE_DAILY_QUOTA = 10;

export async function POST(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session) return Response.json({ error: "Non authentifié" }, { status: 401 });

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Requête invalide" }, { status: 400 });
  const body = parsed.data;

  const user = await prisma.user.findUnique({ where: { id: session.id } });
  if (!user) return Response.json({ error: "Utilisateur introuvable" }, { status: 404 });

  const proActive = user.isPro && (!user.proExpiresAt || user.proExpiresAt > new Date());

  // Quota plan Explorateur : 10 requêtes Mentor / jour (Pro = illimité)
  if (!proActive) {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const count = await prisma.mentorRequest.count({
      where: { userId: user.id, createdAt: { gte: startOfDay } },
    });
    if (count >= FREE_DAILY_QUOTA) {
      return Response.json(
        { error: "Quota Mentor atteint (10/jour). Passe Pro pour l'illimité.", quota: true },
        { status: 429 }
      );
    }
  }

  const lesson = await prisma.lesson.findFirst({
    where: {
      slug: body.lessonSlug,
      chapter: { slug: body.chapterSlug, course: { slug: body.courseSlug } },
    },
    include: { chapter: { include: { course: true } } },
  });

  const stripMd = (s: string) => s.replace(/[#*`~>]/g, "").replace(/\s+/g, " ").trim();
  const contextText = `CONTEXTE AUTOMATIQUE — Leçon : « ${lesson?.title ?? body.lessonSlug} » (${lesson?.chapter.course.title ?? body.courseSlug} › ${lesson?.chapter.title ?? body.chapterSlug}).
Objectif de l'exercice : ${lesson?.instructionsMarkdown ? stripMd(lesson.instructionsMarkdown).slice(0, 400) : "(non trouvé)"}
Code actuel de l'élève :
${body.currentCode || "(vide)"}
Dernière sortie/erreur du moteur : ${body.lastOutput || "(rien d'exécuté encore)"}`;

  // Trace de quota en base (non bloquant)
  prisma.mentorRequest.create({ data: { userId: user.id, lessonSlug: body.lessonSlug } }).catch(() => null);

  if (!process.env.GROQ_API_KEY) {
    // Sans clé Groq : réponse de secours socratique (l'app reste utilisable)
    const fallback =
      `Je n'ai pas accès à mon cerveau Groq pour l'instant (GROQ_API_KEY manquante), mais je peux déjà te guider : relis la consigne « ${lesson?.title ?? "de la leçon"} » étape par étape, ` +
      `vérifie ta syntaxe ligne par ligne, et compare ta sortie à celle attendue. Que se passe-t-il si tu exécutes juste la première ligne ?`;
    const sse = new Response(
      streamText(fallback),
      { headers: sseHeaders() }
    );
    return sse;
  }

  try {
    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

    // Modèle demandé (sélecteur du panneau Mentor) + chaîne de repli
    // automatique : si Groq répond 404 model_not_found (modèle déprécié)
    // ou 429 (quota/saturation), on essaie le modèle suivant.
    const requested = resolveGroqModel(body.model);
    const chain = groqModelFallbackChain(requested);

    const encoder = new TextEncoder();
    let sseStream: ReadableStream<Uint8Array> | null = null;
    let usedModel = "";

    for (const model of chain) {
      try {
        const stream = await groq.chat.completions.create({
          model,
          stream: true,
          temperature: 0.6,
          max_tokens: 420,
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "system", content: contextText },
            ...body.messages.slice(-8),
          ],
        });

        usedModel = model;
        sseStream = new ReadableStream({
          async start(controller) {
            try {
              // Le client sait quel modèle a répondu (affichage header).
              controller.enqueue(encoder.encode(`data: ${JSON.stringify({ model: groqModelLabel(usedModel) })}\n\n`));
              for await (const chunk of stream) {
                const delta = chunk.choices[0]?.delta?.content ?? "";
                if (delta) controller.enqueue(encoder.encode(`data: ${JSON.stringify({ delta })}\n\n`));
              }
              controller.enqueue(encoder.encode("data: [DONE]\n\n"));
            } catch (e) {
              controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: String(e) })}\n\n`));
            } finally {
              controller.close();
            }
          },
        });
        break;
      } catch (err) {
        const status = (err as { status?: number }).status;
        const retriable = status === 404 || status === 429;
        console.error(`mentor chat: modèle ${model} indisponible (status ${status ?? "?"})${retriable ? " — repli sur le suivant" : ""}`);
        if (!retriable || model === chain[chain.length - 1]) throw err;
      }
    }

    if (!sseStream) throw new Error("Aucun modèle Groq disponible");
    return new Response(sseStream, { headers: sseHeaders() });
  } catch (err) {
    console.error("mentor chat:", err);
    return Response.json({ error: "Mentor indisponible — réessaie dans un instant" }, { status: 502 });
  }
}

function sseHeaders(): HeadersInit {
  return {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    Connection: "keep-alive",
  };
}

function streamText(text: string): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  return new ReadableStream({
    start(controller) {
      // Découpe par petits deltas pour imiter le streaming
      const words = text.split(/(\s+)/);
      let i = 0;
      const tick = () => {
        const batch = words.slice(i, i + 4).join("");
        i += 4;
        if (batch) controller.enqueue(encoder.encode(`data: ${JSON.stringify({ delta: batch })}\n\n`));
        if (i < words.length) setTimeout(tick, 30);
        else {
          controller.enqueue(encoder.encode("data: [DONE]\n\n"));
          controller.close();
        }
      };
      tick();
    },
  });
}
