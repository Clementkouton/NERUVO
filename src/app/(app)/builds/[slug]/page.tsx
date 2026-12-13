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
    instructionsMarkdown: build.instructionsMarkdown,
    starterCode: build.starterCode,
    solutionCode: build.solutionCode,
    validationRules: build.validationRules,
    hints: build.hints,
    execEngine: build.execEngine,
    xp: build.xp,
  };

  return <BuildRunner build={dto} completed={Boolean(done)} userName={session.name.split(" ")[0]} />;
}
