"use client";

// ============================================================
// Défi Mensuel — compte à rebours (fin du mois courant) et
// formulaire de soumission (POST /api/community/challenge).
// ============================================================
import { useEffect, useMemo, useState } from "react";
import {
  IconSend,
  IconTrophy,
  IconCircleCheck,
  IconExternalLink,
  IconLogin,
} from "@/lib/icons";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";

interface Props {
  authed: boolean;
  xpReward: number;
  /** Soumission déjà effectuée ce mois-ci par l'utilisateur courant (ou null). */
  mySubmission: { repoUrl: string; createdAtLabel: string } | null;
}

/** Temps restant jusqu'à la fin du mois (23:59:59 du dernier jour). */
function useCountdown() {
  const target = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
  }, []);
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    function tick() {
      setLeft(Math.max(0, target.getTime() - Date.now()));
    }
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [target]);

  if (left == null) return null; // SSR : rien avant montage (aucun mismatch)
  const days = Math.floor(left / 86_400_000);
  const hours = Math.floor((left % 86_400_000) / 3_600_000);
  const minutes = Math.floor((left % 3_600_000) / 60_000);
  const seconds = Math.floor((left % 60_000) / 1000);
  return { days, hours, minutes, seconds };
}

function Countdown() {
  const c = useCountdown();
  if (!c) {
    // squelette SSR de taille stable
    return (
      <div className="flex gap-2.5" aria-hidden>
        {["--", "--", "--", "--"].map((v, i) => (
          <div key={i} className="flex min-w-16 flex-col items-center rounded-xl border-2 border-white/25 bg-white/10 px-3 py-2.5">
            <span className="text-xl font-extrabold tabular-nums">{v}</span>
            <span className="text-[10px] font-bold uppercase tracking-wider text-white/70">{["Jours", "Heures", "Min", "Sec"][i]}</span>
          </div>
        ))}
      </div>
    );
  }
  const cells: [string, string][] = [
    [String(c.days).padStart(2, "0"), "Jours"],
    [String(c.hours).padStart(2, "0"), "Heures"],
    [String(c.minutes).padStart(2, "0"), "Min"],
    [String(c.seconds).padStart(2, "0"), "Sec"],
  ];
  return (
    <div className="flex gap-2.5" role="timer" aria-label="Temps restant avant la fin du défi">
      {cells.map(([v, l]) => (
        <div key={l} className="flex min-w-16 flex-col items-center rounded-xl border-2 border-white/25 bg-white/10 px-3 py-2.5">
          <span className="text-xl font-extrabold tabular-nums">{v}</span>
          <span className="text-[10px] font-bold uppercase tracking-wider text-white/70">{l}</span>
        </div>
      ))}
    </div>
  );
}

export function ChallengeSubmit({ authed, xpReward, mySubmission }: Props) {
  const router = useRouter();
  const [repoUrl, setRepoUrl] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ xpGained: number; newBadges: string[] } | null>(null);

  async function submit() {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/community/challenge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repoUrl, notes: notes.trim() || undefined }),
      });
      if (res.status === 401) {
        window.location.href = "/login?next=/community/monthly-challenge";
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Erreur");
      if (data.already) {
        setError("Tu as déjà soumis ton projet ce mois-ci — une soumission par mois !");
      } else {
        setResult({ xpGained: data.xpGained, newBadges: data.newBadges ?? [] });
        router.refresh();
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur");
    } finally {
      setBusy(false);
    }
  }

  if (result || mySubmission) {
    const shown = mySubmission && !result ? mySubmission : null;
    return (
      <div className="card-flat p-6">
        <h3 className="flex items-center gap-2 text-base font-extrabold text-ink-dark dark:text-ink-on-dark">
          <IconCircleCheck size={20} className="text-semantic-success" />
          {result ? "Soumission enregistrée !" : "Projet déjà soumis ce mois-ci"}
        </h3>
        {result && (
          <p className="mt-2 flex flex-wrap items-center gap-2 text-sm font-bold text-semantic-success">
            <span className="inline-flex items-center gap-1 rounded-xl border-2 border-accent bg-accent-soft px-2.5 py-1 text-primary dark:bg-[#161F33] dark:text-accent">
              <IconTrophy size={15} /> +{result.xpGained} XP
            </span>
            {result.newBadges.map(b => (
              <span key={b} className="inline-flex items-center gap-1 rounded-xl border-2 border-accent bg-accent px-2.5 py-1 text-primary">
                Badge « {b} » débloqué
              </span>
            ))}
          </p>
        )}
        <p className="mt-3 text-sm font-semibold text-ink-muted">
          {shown ? (
            <>
              Dépôt soumis {shown.createdAtLabel} :{" "}
              <a href={shown.repoUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary underline decoration-accent decoration-2 underline-offset-2 dark:text-accent">
                voir le dépôt <IconExternalLink size={13} />
              </a>
            </>
          ) : (
            "Ton projet est enregistré pour ce mois. L'équipe vérifiera la conformité aux règles — bon courage !"
          )}
        </p>
      </div>
    );
  }

  return (
    <div className="card-flat p-6">
      <h3 className="text-base font-extrabold text-ink-dark dark:text-ink-on-dark">Soumettre mon projet</h3>
      <p className="mt-1 text-sm text-ink-muted">
        Publie ton code sur un dépôt public (GitHub, GitLab…) puis colle son URL. La première soumission valide du mois
        crédite <strong className="text-primary dark:text-accent">+{xpReward} XP</strong> et le badge exclusif.
      </p>

      {authed ? (
        <div className="mt-4 space-y-3">
          <input
            value={repoUrl}
            onChange={e => setRepoUrl(e.target.value)}
            type="url"
            placeholder="https://github.com/ton-pseudo/defi-du-mois"
            className="w-full rounded-xl border-2 border-line-light bg-surface-light px-3.5 py-2.5 text-sm font-semibold text-ink-dark placeholder:font-normal placeholder:text-ink-muted focus:border-accent focus:outline-none dark:border-line-dark dark:bg-surface-dark dark:text-ink-on-dark"
          />
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            rows={3}
            maxLength={500}
            placeholder="Notes (optionnel) : technologies utilisées, difficultés rencontrées, ce dont tu es fier…"
            className="w-full resize-none rounded-xl border-2 border-line-light bg-surface-light p-3.5 text-sm text-ink-dark placeholder:text-ink-muted focus:border-accent focus:outline-none dark:border-line-dark dark:bg-surface-dark dark:text-ink-on-dark"
          />
          <div className="flex items-center justify-between">
            {error ? <span className="text-xs font-semibold text-semantic-error">{error}</span> : <span />}
            <Button size="sm" variant="accent" onClick={() => void submit()} disabled={busy || repoUrl.trim().length < 8}>
              <IconSend size={15} /> Soumettre mon projet
            </Button>
          </div>
        </div>
      ) : (
        <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border-2 border-dashed border-line-light p-4 dark:border-line-dark">
          <p className="flex items-center gap-1.5 text-sm font-semibold text-ink-muted">
            <IconLogin size={16} /> Connecte-toi pour soumettre ton projet.
          </p>
          <Button href="/login?next=/community/monthly-challenge" variant="accent" size="sm">
            Se connecter
          </Button>
        </div>
      )}
    </div>
  );
}

export { Countdown };
