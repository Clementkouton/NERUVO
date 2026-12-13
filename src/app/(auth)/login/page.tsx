import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/auth-forms";

export const metadata: Metadata = { title: "Connexion" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; reset?: string }> }) {
  const sp = await searchParams;
  return (
    <div className="card-flat p-8">
      <h1 className="text-2xl font-extrabold text-primary dark:text-white">
        {sp.reset ? "Mot de passe changé ✅" : "Bon retour !"}
      </h1>
      <p className="mb-6 mt-1.5 text-sm text-slate-500 dark:text-slate-400">
        {sp.reset ? "Connecte-toi avec ton nouveau mot de passe." : "Reprends ta série (streak) là où tu l'as laissée."}
      </p>
      <LoginForm next={sp.next} />
    </div>
  );
}
