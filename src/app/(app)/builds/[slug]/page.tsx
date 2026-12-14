import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { BUILD_BY_SLUG, BUILDS } from "@/data/builds";
import { BuildRunner, type BuildDTO } from "@/components/builds/build-runner";

interface Props {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return BUILDS.map(b => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const build = BUILD_BY_SLUG[slug];
  return { title: build ? `Projet : ${build.title}` : "Projet" };
}

/** Compose le brief complet du projet (consigne + cahier des charges + étapes + architecture + grille). */
function buildBriefMarkdown(build: NonNullable<(typeof BUILDS)[number]>): string {
  const g = build.guide;
  const steps = g.steps.map((s, i) => `${i + 1}. ${s}`).join("\n");
  const rubric = g.rubric.map(r => `- ${r}`).join("\n");
  return [
    build.instructionsMarkdown,
    "",
    "## Cahier des charges",
    g.spec,
    "",
    "## Étapes guidées",
    steps,
    "",
    "## Architecture attendue",
    "```text",
    g.architecture.replace(/```[a-z]*\n?/g, "").replace(/```$/g, "").trim(),
    "```",
    "",
    "## Grille d'évaluation (auto-évaluation avant de valider)",
    rubric,
    "",
    `## Tutoriel vidéo recommandé (français)`,
    `« ${build.video.title} » — ${build.video.author} (vidéo intégrée dans la colonne de gauche via le catalogue).`,
  ].join("\n");
}

export default async function BuildDetailPage({ params }: Props) {
  const { slug } = await params;
  const build = BUILD_BY_SLUG[slug];
  if (!build) notFound();

  const session = await getSession();
  if (!session) return null; // garantie par le layout (app)

  const done = await prisma.bonusCompletion.findUnique({
    where: { userId_kind_refSlug: { userId: session.id, kind: "build", refSlug: build.slug } },
  });

  const dto: BuildDTO = {
    slug: build.slug,
    title: build.title,
    language: build.language,
    difficulty: build.difficulty,
    description: build.description,
    instructionsMarkdown: buildBriefMarkdown(build),
    starterCode: build.starterCode,
    solutionCode: build.solutionCode,
    validationRules: build.validationRules,
    hints: build.hints,
    execEngine: build.execEngine,
    xp: build.xp,
  };

  return <BuildRunner build={dto} completed={Boolean(done)} userName={session.name.split(" ")[0]} />;
}
