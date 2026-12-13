import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { IconCertificate, IconCopy } from "@tabler/icons-react";
import { Card, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Mes certificats" };

export default async function CertificatesPage() {
  const session = await getSession();
  if (!session) return null; // garantie par le layout (app)

  const certificates = await prisma.certificate.findMany({
    where: { userId: session.id },
    orderBy: { issuedAt: "desc" },
    include: { course: { select: { title: true, slug: true } } },
  });

  return (
    <div className="mx-auto max-w-4xl">
        <h1 className="text-3xl font-extrabold text-primary dark:text-white">
          Mes <span className="text-accent">certificats</span>
        </h1>
        <p className="mt-2 text-ink-muted dark:text-ink-dark-muted">
          Chaque parcours terminé à 100 % génère un certificat vérifiable publiquement (code NRV-XXXX-XXXX).
        </p>

        {certificates.length === 0 ? (
          <Card className="mt-8 text-center">
            <IconCertificate size={34} className="mx-auto text-accent" />
            <CardTitle className="mt-3">Aucun certificat pour l&apos;instant</CardTitle>
            <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-ink-muted dark:text-ink-dark-muted">
              Termine toutes les leçons d&apos;un parcours (Python, SQL, HTML…) pour débloquer ton premier certificat
              officiel NERUVO avec son code de vérification public.
            </p>
            <Button href="/courses" variant="accent" className="mt-5">Voir les parcours</Button>
          </Card>
        ) : (
          <div className="mt-8 space-y-4">
            {certificates.map(c => (
              <Card key={c.id} className="flex flex-wrap items-center gap-5">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-white">
                  <IconCertificate size={26} />
                </span>
                <div className="min-w-0 flex-1">
                  <CardTitle>{c.course.title}</CardTitle>
                  <p className="mt-1 text-sm text-ink-muted dark:text-ink-dark-muted">
                    Délivré à {session.name} le {formatDate(c.issuedAt)}
                  </p>
                  <p className="mt-1.5 font-mono text-sm font-bold text-primary dark:text-accent">
                    <IconCopy size={13} className="mr-1 inline" /> {c.verificationCode}
                  </p>
                </div>
                <Button href={`/verify/${c.verificationCode}`} variant="accent" size="sm">Vérifier publiquement →</Button>
              </Card>
            ))}
          </div>
        )}
    </div>
  );
}
