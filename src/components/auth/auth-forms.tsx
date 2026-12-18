"use client";

import { useState } from "react";
import {
  IconAlertTriangle,
  IconEye,
  IconEyeOff,
  IconLock,
  IconMail,
  IconUser,
} from "@/lib/icons";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function ErrorBox({ message }: { message: string }) {
  return (
    <div className="flex items-start gap-2 rounded-xl border-2 border-semantic-error bg-semantic-error/10 px-4 py-3 text-sm font-medium text-semantic-error">
      <IconAlertTriangle size={16} className="mt-0.5 shrink-0" />
      {message}
    </div>
  );
}

/** Délai dur des requêtes d'auth : au-delà, on abandonne et on affiche une erreur. */
const FETCH_TIMEOUT_MS = 15_000;

interface FetchJsonResult {
  ok: boolean;
  data: Record<string, unknown>;
}

/**
 * POST JSON avec AbortController : la promesse ne peut jamais rester en
 * suspens (bouclier navigateur, extension, réseau coupé…), le bouton
 * repasse toujours à son état normal et un message clair s'affiche.
 */
async function postJson(url: string, body: unknown): Promise<FetchJsonResult> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: ctrl.signal,
    });
    let data: Record<string, unknown> = {};
    try {
      data = (await res.json()) as Record<string, unknown>;
    } catch {
      /* corps vide ou non-JSON (ex : 502 d'infra) */
    }
    return { ok: res.ok, data };
  } finally {
    clearTimeout(timer);
  }
}

/** Libellé d'erreur lisible : abort → délai dépassé, sinon message serveur. */
function errorMessage(err: unknown, fallback: string): string {
  if (err instanceof DOMException && err.name === "AbortError") {
    return "Délai dépassé — vérifie ta connexion Internet (ou un bloqueur de contenu) puis réessaie.";
  }
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}

function PasswordInput({ label, name, placeholder, autoComplete }: { label: string; name: string; placeholder?: string; autoComplete?: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Input
        label={label}
        name={name}
        type={show ? "text" : "password"}
        placeholder={placeholder}
        autoComplete={autoComplete}
        icon={<IconLock size={16} />}
        required
        minLength={8}
        className="pr-11"
      />
      <button
        type="button"
        onClick={() => setShow(s => !s)}
        className="absolute right-3.5 top-[34px] z-10 text-slate-400 transition-colors hover:text-primary dark:text-slate-500 dark:hover:text-accent"
        aria-label={show ? "Masquer le mot de passe" : "Afficher le mot de passe"}
      >
        {show ? <IconEyeOff size={16} /> : <IconEye size={16} />}
      </button>
    </div>
  );
}

export function LoginForm({ next }: { next?: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const fd = new FormData(e.currentTarget);
    try {
      const { ok, data } = await postJson("/api/auth/login", {
        email: fd.get("email"),
        password: fd.get("password"),
      });
      if (!ok) throw new Error((data.error as string) ?? "Connexion impossible");
      const safeNext = next && next.startsWith("/") ? next : "/dashboard";
      router.push(safeNext);
      router.refresh();
    } catch (err) {
      setError(errorMessage(err, "Connexion impossible"));
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {error && <ErrorBox message={error} />}
      <Input label="Email" name="email" type="email" placeholder="awa@exemple.sn" autoComplete="email" icon={<IconMail size={16} />} required />
      <PasswordInput label="Mot de passe" name="password" autoComplete="current-password" />
      <div className="flex items-center justify-between text-sm">
        <Link href="/forgot-password" className="font-semibold text-primary hover:underline dark:text-accent">
          Mot de passe oublié ?
        </Link>
      </div>
      <Button type="submit" variant="primary" size="lg" className="w-full" disabled={loading}>
        {loading ? "Connexion…" : "Se connecter"}
      </Button>
      <p className="text-center text-sm text-slate-500 dark:text-slate-400">
        Pas encore de compte ?{" "}
        <Link href="/register" className="font-bold text-primary hover:underline dark:text-accent">
          Créer un compte gratuit
        </Link>
      </p>
    </form>
  );
}

export function RegisterForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const password = String(fd.get("password"));
    if (password !== fd.get("confirm")) {
      setError("Les deux mots de passe ne correspondent pas.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const { ok, data } = await postJson("/api/auth/register", {
        name: fd.get("name"), username: fd.get("username"),
        email: fd.get("email"), password,
      });
      if (!ok) throw new Error((data.error as string) ?? "Inscription impossible");
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(errorMessage(err, "Inscription impossible"));
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {error && <ErrorBox message={error} />}
      <Input label="Nom complet" name="name" placeholder="Awa Diop" autoComplete="name" icon={<IconUser size={16} />} required />
      <Input label="Pseudo" name="username" placeholder="awa_codes" autoComplete="username" icon={<IconUser size={16} />} required minLength={3} pattern="[a-zA-Z0-9_-]+" title="Lettres, chiffres, tirets uniquement" />
      <Input label="Email" name="email" type="email" placeholder="awa@exemple.sn" autoComplete="email" icon={<IconMail size={16} />} required />
      <PasswordInput label="Mot de passe (8 caractères min.)" name="password" autoComplete="new-password" />
      <PasswordInput label="Confirmer le mot de passe" name="confirm" autoComplete="new-password" />
      <Button type="submit" variant="accent" size="lg" className="w-full" disabled={loading}>
        {loading ? "Création du profil…" : "Créer mon compte gratuit"}
      </Button>
      <p className="text-center text-sm text-slate-500 dark:text-slate-400">
        Déjà inscrit ?{" "}
        <Link href="/login" className="font-bold text-primary hover:underline dark:text-accent">
          Se connecter
        </Link>
      </p>
    </form>
  );
}

export function ForgotForm() {
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const fd = new FormData(e.currentTarget);
    try {
      // Réponse volontairement identique que le compte existe ou non (anti-énumération)
      await postJson("/api/auth/forgot-password", { email: fd.get("email") });
    } catch {
      /* même en cas d'échec réseau, on affiche le message générique */
    } finally {
      setSent(true);
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <div className="card-flat p-6 text-center">
        <h2 className="text-xl font-extrabold">Email envoyé</h2>
        <p className="mt-2 text-sm leading-7 text-slate-500 dark:text-slate-400">
          Si un compte existe avec cet email, un lien de réinitialisation valable <strong>1 heure</strong> vient
          d&apos;être envoyé. Pense à vérifier tes spams.
        </p>
        <Button href="/login" variant="outline" className="mt-5">Retour à la connexion</Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Input label="Email du compte" name="email" type="email" placeholder="awa@exemple.sn" autoComplete="email" icon={<IconMail size={16} />} required />
      <Button type="submit" variant="primary" size="lg" className="w-full" disabled={loading}>
        {loading ? "Envoi…" : "Envoyer le lien de réinitialisation"}
      </Button>
      <p className="text-center text-sm text-slate-500 dark:text-slate-400">
        <Link href="/login" className="font-bold text-primary hover:underline dark:text-accent">Retour à la connexion</Link>
      </p>
    </form>
  );
}

export function ResetForm({ token }: { token: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    if (fd.get("password") !== fd.get("confirm")) {
      setError("Les deux mots de passe ne correspondent pas.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const { ok, data } = await postJson("/api/auth/reset-password", {
        token,
        password: fd.get("password"),
      });
      if (!ok) throw new Error((data.error as string) ?? "Lien invalide ou expiré");
      router.push("/login?reset=1");
      router.refresh();
    } catch (err) {
      setError(errorMessage(err, "Lien invalide ou expiré"));
      setLoading(false);
    }
  }

  if (!token) {
    return (
      <div className="card-flat p-6 text-center">
        <h2 className="text-xl font-extrabold">Lien manquant</h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Ce lien doit être ouvert depuis l&apos;email de réinitialisation.</p>
        <Button href="/forgot-password" variant="outline" className="mt-5">Demander un nouveau lien</Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {error && <ErrorBox message={error} />}
      <PasswordInput label="Nouveau mot de passe (8 caractères min.)" name="password" autoComplete="new-password" />
      <PasswordInput label="Confirmer le nouveau mot de passe" name="confirm" autoComplete="new-password" />
      <Button type="submit" variant="primary" size="lg" className="w-full" disabled={loading}>
        {loading ? "Enregistrement…" : "Changer mon mot de passe"}
      </Button>
    </form>
  );
}
