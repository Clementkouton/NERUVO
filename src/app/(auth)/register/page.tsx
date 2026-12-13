import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/auth-forms";

export const metadata: Metadata = { title: "Créer un compte" };

export default function RegisterPage() {
  return (
    <div className="card-flat p-8">
      <h1 className="text-2xl font-extrabold text-primary dark:text-white">Crée ton profil codeur</h1>
      <p className="mb-6 mt-1.5 text-sm text-slate-500 dark:text-slate-400">
        Gratuit pour toujours — plan Explorateur, aucunement de carte bancaire requis.
      </p>
      <RegisterForm />
    </div>
  );
}
