import type { Metadata } from "next";
import { ForgotForm } from "@/components/auth/auth-forms";

export const metadata: Metadata = { title: "Mot de passe oublié" };

export default function ForgotPasswordPage() {
  return (
    <div className="card-flat p-8">
      <h1 className="text-2xl font-extrabold text-primary dark:text-white">Mot de passe oublié</h1>
      <p className="mb-6 mt-1.5 text-sm text-slate-500 dark:text-slate-400">
        Entre ton email : tu recevras un lien sécurisé valable 1 heure pour choisir un nouveau mot de passe.
      </p>
      <ForgotForm />
    </div>
  );
}
