// ============================================================
// NERUVO — API Mentor IA Groq en streaming (SSE)
// Audit v3 « hyper-contextuel » : session JWT maison, quota via
// MentorRequest en PostgreSQL, gestion d'absence de GROQ_API_KEY,
// prompt socratique strict (jamais la solution complète).
// Contexte injecté silencieusement à chaque message :
//  - parcours, chapitre, théorie de la leçon, critères de validation
//  - code de l'élève AVEC numéros de ligne
//  - sortie console exacte + erreur de la dernière exécution
//  - profil de progression (niveau, XP, streak)
// Modes contextuels : chat | analyze | debug | example.
// ============================================================
import { NextRequest } from "next/server";
import { z } from "zod";
import Groq from "groq-sdk";
import { prisma } from "@/lib/prisma";
import { getSessionFromRequest } from "@/lib/session";
import { resolveGroqModel, groqModelFallbackChain, groqModelLabel } from "@/lib/groq-models";
import { levelProgress } from "@/lib/xp";

export const runtime = "nodejs";

const BASE_PROMPT = `Tu es le Mentor IA officiel de NERUVO. Tu accompagnes l'apprenant avec bienveillance, clarté et concision, en français impeccable.
RÈGLE D'OR : Ne donne JAMAIS la solution complète prête à copier-coller de l'exercice en cours.
Analyse le code actuel de l'élève et son erreur, explique le concept simplement avec une analogie concrète, pointe la ligne ou la logique qui pose problème, et pose une question courte pour l'aider à trouver lui-même la correction.
Maximum 140 mots par réponse.`;

/** Consignes spécifiques par mode contextuel (boutons du panneau Mentor). */
const MODE_PROMPTS: Record<string, string> = {
  chat: "",
  analyze: `MODE « ANALYSER MON CODE » : relis le code de l'élève ligne par ligne. Numérote les lignes problématiques, décris précisément ce que chaque partie fait et ce qui bloque, du plus important au plus secondaire. Suggère une piste de correction sans jamais écrire le code complet de la solution.`,
  debug: `MODE « DÉBOGAGER L'ERREUR » : l'élève vient de rencontrer une erreur console. Explique sa cause EXACTE en français simple (le type d'erreur, la ligne fautive, la valeur inattendue), puis donne UNE étape concrète de correction sans révéler la solution complète.`,
  example: `MODE « EXEMPLE SIMILAIRE » : génère un MINI-exemple (5-12 lignes) sur un AUTRE thème que l'exercice, qui illustre exactement la même syntaxe ou le même concept par analogie, avec des commentaires en français. Ne résous pas l'exercice en cours — l'analogie doit rester suffisamment différente pour que l'élève transpose lui-même.`,
};

const schema = z.object({
  courseSlug: z.string(),
  chapterSlug: z.string(),
  lessonSlug: z.string(),
  currentCode: z.string().max(20_000).default(""),
  lastOutput: z.string().max(4_000).default(""),
  mode: z.enum(["chat", "analyze", "debug", "example"]).default("chat"),
  model: z.string().max(80).optional(),
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(4_000) }))
    .max(12)
    .default([]),
});

const FREE_DAILY_QUOTA = 10;

/** Rend le code de l'élève avec numéros de ligne (format IDE). */
function withLineNumbers(code: string): string {
  if (!code.trim()) return "(vide)";
  return code
    .split("\n")
    .map((l, i) => `${String(i + 1).padStart(3, " ")} | ${l}`)
    .join("\n");
}

const stripMd = (s: string) => s.replace(/[#*`~>]/g, "").replace(/\s+/g, " ").trim();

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

  // — Contexte pédagogique complet (injecté silencieusement) —
  const rulesChecks = Array.isArray((lesson?.validationRules as { checks?: string[] })?.checks)
    ? ((lesson?.validationRules as { checks?: string[] }).checks as string[])
    : [];
  const lv = levelProgress(user.xp);
  const profileText = `PROFIL DE L'ÉLÈVE — Prénom : ${user.name.split(" ")[0]} · Niveau ${lv.level} · ${user.xp} XP (${lv.current}/${lv.needed} vers le niveau suivant) · Série de ${user.streak} jour(s).`;
  const theoryText = lesson?.contentMarkdown ? stripMd(lesson.contentMarkdown).slice(0, 1_500) : "(théorie indisponible)";
  const checksText = rulesChecks.length ? rulesChecks.map(c => `- ${c}`).join("\n") : "(aucun critère explicite)";
  const outputText = body.lastOutput.trim() || "(rien d'exécuté encore)";

  const contextText = `CONTEXTE AUTOMATIQUE — Leçon : « ${lesson?.title ?? body.lessonSlug} » (${lesson?.chapter.course.title ?? body.courseSlug} › ${lesson?.chapter.title ?? body.chapterSlug}).
Objectif de l'exercice : ${lesson?.instructionsMarkdown ? stripMd(lesson.instructionsMarkdown).slice(0, 500) : "(non trouvé)"}
Théorie de la leçon (résumé) : ${theoryText}
Critères de validation exacts :
${checksText}
${profileText}
Code actuel de l'élève (avec numéros de ligne) :
${withLineNumbers(body.currentCode)}
Sortie console / erreur de la dernière exécution :
${outputText}`;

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
    const modeInstruction = MODE_PROMPTS[body.mode] ?? "";
    const systemContent = modeInstruction ? `${BASE_PROMPT}\n\n${modeInstruction}` : BASE_PROMPT;

    const encoder = new TextEncoder();
    let sseStream: ReadableStream<Uint8Array> | null = null;
    let usedModel = "";

    for (const model of chain) {
      try {
        const stream = await groq.chat.completions.create({
          model,
          stream: true,
          temperature: body.mode === "example" ? 0.7 : 0.6,
          max_tokens: body.mode === "chat" ? 460 : 560,
          messages: [
            { role: "system", content: systemContent },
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
