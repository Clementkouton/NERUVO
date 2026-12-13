import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { IconShieldCheck } from "@tabler/icons-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

export const metadata: Metadata = { title: "Vérifier un certificat" };

export default async function VerifySearchPage({ searchParams }: { searchParams: Promise<{ code?: string }> }) {
  const sp = await searchParams;
  const code = sp.code?.trim().toUpperCase();
  if (code) redirect(`/verify/${encodeURIComponent(code)}`);

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-xl px-4 py-16 sm:px-6">
        <div className="card-flat p-8 text-center">
          <IconShieldCheck size={36} className="mx-auto text-accent" />
          <h1 className="mt-4 text-2xl font-extrabold">Vérifier un certificat NERUVO</h1>
          <p className="mt-2 text-sm leading-7 text-ink-muted dark:text-ink-dark-muted">
            Entre le code au format <strong>NRV-XXXX-XXXX</strong> figurant sur le certificat pour confirmer son
            authenticité (nom, parcours, date d&apos;émission).
          </p>
          <form action="/verify" method="get" className="mt-6 flex gap-2">
            <input
              name="code"
              placeholder="NRV-A1B2-C3D4"
              pattern="[A-Za-z0-9-]{4,20}"
              required
              className="flex-1 rounded-xl border-2 border-line-light bg-surface-light px-4 py-3 font-mono text-sm uppercase focus:border-accent focus:outline-none dark:border-line-dark dark:bg-surface-dark"
            />
            <button type="submit" className="rounded-xl border-2 border-accent bg-accent px-5 py-3 text-sm font-extrabold text-primary hover:bg-accent-hover">
              Vérifier
            </button>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
}
