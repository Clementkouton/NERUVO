"use client";

// ============================================================
// Paramètres du compte — formulaire profil (nom, pseudo) et
// formulaire mot de passe. Les notifications utilisent les
// couleurs sémantiques flat NERUVO (zéro dégradé).
// ============================================================
import { useState } from "react";
import {
  IconCircleCheck,
  IconAlertTriangle,
  IconUser,
  IconLock,
} from "@/lib/icons";
import { useRouter } from "next/navigation";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

function Notice({ tone, children }: { tone: "ok" | "error"; children: React.ReactNode }) {
  return (
    <p
      className={
        tone === "ok"
          ? "flex items-center gap-2 rounded-xl border-2 border-semantic-success bg-green-50 px-3 py-2 text-sm font-semibold text-semantic-success dark:bg-green-950/50"
          : "flex items-center gap-2 rounded-xl border-2 border-semantic-error bg-red-50 px-3 py-2 text-sm font-semibold text-semantic-error dark:bg-red-950/40"
      }
    >
      {tone === "ok" ? <IconCircleCheck size={15} /> : <IconAlertTriangle size={15} />} {children}
    </p>
  );
}

export function ProfileForm({ name, username }: { name: string; username: string }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    const fd = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: fd.get("name"), username: fd.get("username") }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Enregistrement impossible");
      setNotice({ tone: "ok", text: "Profil mis à jour." });
      router.refresh();
    } catch (err) {
      setNotice({ tone: "error", text: err instanceof Error ? err.message : "Erreur inattendue" });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {notice && <Notice tone={notice.tone}>{notice.text}</Notice>}
      <Input label="Nom complet" name="name" defaultValue={name} icon={<IconUser size={16} />} required minLength={2} />
      <Input label="Pseudo (classement)" name="username" defaultValue={username} icon={<IconUser size={16} />} required minLength={3} pattern="[a-zA-Z0-9_-]+" title="Lettres, chiffres et tirets uniquement" />
      <Button type="submit" variant="primary" disabled={saving}>
        {saving ? "Enregistrement…" : "Enregistrer mon profil"}
      </Button>
    </form>
  );
}

export function PasswordForm() {
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setSaving(true);
    setNotice(null);
    const fd = new FormData(form);
    if (fd.get("confirm") !== fd.get("newPassword")) {
      setNotice({ tone: "error", text: "Les deux mots de passe ne correspondent pas." });
      setSaving(false);
      return;
    }
    try {
      const res = await fetch("/api/account/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: fd.get("currentPassword"), newPassword: fd.get("newPassword") }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Changement impossible");
      setNotice({ tone: "ok", text: "Mot de passe changé avec succès." });
      form.reset();
    } catch (err) {
      setNotice({ tone: "error", text: err instanceof Error ? err.message : "Erreur inattendue" });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {notice && <Notice tone={notice.tone}>{notice.text}</Notice>}
      <Input label="Mot de passe actuel" name="currentPassword" type="password" autoComplete="current-password" icon={<IconLock size={16} />} required />
      <Input label="Nouveau mot de passe (8 caractères min.)" name="newPassword" type="password" autoComplete="new-password" icon={<IconLock size={16} />} required minLength={8} />
      <Input label="Confirmer le nouveau mot de passe" name="confirm" type="password" autoComplete="new-password" icon={<IconLock size={16} />} required minLength={8} />
      <Button type="submit" variant="primary" disabled={saving}>
        {saving ? "Changement…" : "Changer mon mot de passe"}
      </Button>
    </form>
  );
}
