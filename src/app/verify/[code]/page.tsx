import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { IconCircleCheck, IconCertificate, IconSchool, IconUser, IconCalendarEvent, IconShieldCheck } from "@tabler/icons-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Vérification de certificat" };

interface Props {
  params: Promise<{ code: string }>;
}

export default async function VerifyCodePage({ params }: Props) {
  const { code: raw } = await params;
  const code = decodeURIComponent(raw).trim().toUpperCase();

  const certificate = await prisma.certificate.findUnique({
    where: { verificationCode: code },
    include: { user: { select: { name: true, username: true } }, course: { select: { title: true, language: true } } },
  });

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-xl px-4 py-16 sm:px-6">
        {certificate ? (
          <div className="card-flat overflow-hidden p-0">
            <div className="flex items-center gap-3 bg-semantic-success px-6 py-4 text-white">
              <IconCircleCheck size={22} stroke={2.5} />
              <div>
                <p className="font-extrabold">Certificat authentique ✓</p>
                <p className="text-xs opacity-90">Ce certificat existe bien dans la base NERUVO.</p>
              </div>
            </div>
            <div className="p-7">
              <div className="flex items-center gap-3">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-white">
                  <IconCertificate size={26} />
                </span>
                <div>
                  <p className="font-mono text-sm font-bold text-ink-muted">{certificate.verificationCode}</p>
                  <h1 className="text-xl font-extrabold">{certificate.course.title}</h1>
                </div>
              </div>
              <dl className="mt-6 space-y-3 text-sm">
                <div className="flex items-center gap-3 rounded-xl border-2 border-line-light bg-surface-subtle px-4 py-3 dark:border-line-dark dark:bg-surface-dark">
                  <IconUser size={17} className="text-accent" />
                  <dt className="text-ink-muted">Délivré à</dt>
                  <dd className="ml-auto font-extrabold">{certificate.user.name}</dd>
                </div>
                <div className="flex items-center gap-3 rounded-xl border-2 border-line-light bg-surface-subtle px-4 py-3 dark:border-line-dark dark:bg-surface-dark">
                  <IconSchool size={17} className="text-accent" />
                  <dt className="text-ink-muted">Parcours</dt>
                  <dd className="ml-auto font-extrabold">{certificate.course.title} ({certificate.course.language})</dd>
                </div>
                <div className="flex items-center gap-3 rounded-xl border-2 border-line-light bg-surface-subtle px-4 py-3 dark:border-line-dark dark:bg-surface-dark">
                  <IconCalendarEvent size={17} className="text-accent" />
                  <dt className="text-ink-muted">Émis le</dt>
                  <dd className="ml-auto font-extrabold">{formatDate(certificate.issuedAt)}</dd>
                </div>
              </dl>
              <p className="mt-6 flex items-start gap-2 text-xs leading-6 text-ink-muted dark:text-ink-dark-muted">
                <IconShieldCheck size={14} className="mt-0.5 shrink-0 text-semantic-success" />
                La vérification est publique : toute personne disposant du code peut confirmer l&apos;authenticité de ce
                certificat. Les leçons du parcours ont été validées automatiquement par les moteurs NERUVO.
              </p>
            </div>
          </div>
        ) : (
          <div className="card-flat p-8 text-center">
            <p className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-semantic-error text-2xl font-extrabold text-semantic-error">✗</p>
            <h1 className="mt-4 text-2xl font-extrabold">Certificat introuvable</h1>
            <p className="mt-2 text-sm leading-7 text-ink-muted dark:text-ink-dark-muted">
              Aucun certificat ne correspond au code <strong className="font-mono">{code}</strong>. Vérifie la saisie
              (format NRV-XXXX-XXXX) ou demande au titulaire de copier le code exact depuis son espace.
            </p>
            <a href="/verify" className="mt-5 inline-block rounded-xl border-2 border-primary bg-primary px-5 py-3 text-sm font-bold text-white hover:bg-primary-hover">
              Réessayer
            </a>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
