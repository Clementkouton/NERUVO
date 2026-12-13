import type { Metadata } from "next";
import { ResetForm } from "@/components/auth/auth-forms";

export const metadata: Metadata = { title: "Nouveau mot de passe" };

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const sp = await searchParams;
  return (
    <div className="card-flat p-8">
      <h1 className="text-2xl font-extrabold text-primary dark:text-white">Choisis un nouveau mot de passe</h1>
      <p className="mb-6 mt-1.5 text-sm text-slate-500 dark:text-slate-400">
        Ton lien est valable 1 heure après la demande. Choisis un mot de passe d&apos;au moins 8 caractères.
      </p>
      <ResetForm token={sp.token ?? ""} />
    </div>
  );
}
