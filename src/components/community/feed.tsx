"use client";

// ============================================================
// Feed Communautaire — publications, likes et commentaires RÉELS
// connectés à PostgreSQL via les routes /api/community/*.
// Composant client : état local optimiste + router.refresh().
// ============================================================
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  IconHeart, IconMessageCircle, IconSend, IconCircleCheck, IconBolt, IconLogin,
} from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface FeedComment {
  id: string;
  body: string;
  createdAtLabel: string;
  author: { name: string; username: string };
}

export interface FeedPost {
  id: string;
  title: string;
  body: string;
  createdAtLabel: string;
  author: { name: string; username: string };
  likes: number;
  likedByMe: boolean;
  comments: FeedComment[];
}

function Avatar({ name }: { name: string }) {
  const initials = name
    .split(" ")
    .map(w => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-sm font-extrabold text-white">
      {initials}
    </span>
  );
}

/** Carte publication : like (bascule API) + fil de commentaires (API). */
function PostCard({ post, authed }: { post: FeedPost; authed: boolean }) {
  const router = useRouter();
  const [liked, setLiked] = useState(post.likedByMe);
  const [likeCount, setLikeCount] = useState(post.likes);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleAuthError(res: Response) {
    if (res.status === 401) {
      window.location.href = "/login?next=/community";
      return true;
    }
    return false;
  }

  async function toggleLike() {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/community/posts/${post.id}/like`, { method: "POST" });
      if (handleAuthError(res)) return;
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Erreur");
      setLiked(data.liked);
      setLikeCount(data.count);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur");
    } finally {
      setBusy(false);
    }
  }

  async function submitComment() {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/community/posts/${post.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: draft }),
      });
      if (handleAuthError(res)) return;
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Erreur");
      setDraft("");
      setCommentsOpen(true);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur");
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="card-flat p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <Avatar name={post.author.name} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <p className="text-sm font-extrabold text-ink-dark dark:text-ink-on-dark">{post.author.name}</p>
            <p className="text-xs font-semibold text-ink-muted">@{post.author.username}</p>
            <p className="text-xs text-ink-muted">· {post.createdAtLabel}</p>
          </div>
          {post.title && <h3 className="mt-2 text-[17px] font-bold leading-snug text-ink-dark dark:text-ink-on-dark">{post.title}</h3>}
          <p className="mt-1.5 whitespace-pre-wrap text-[14.5px] leading-6 text-slate-700 dark:text-slate-300">{post.body}</p>
        </div>
      </div>

      {/* Actions */}
      <div className="mt-4 flex items-center gap-2 border-t-2 border-line-light pt-3 dark:border-line-dark">
        <button
          onClick={() => void toggleLike()}
          disabled={busy}
          aria-pressed={liked}
          className={cn(
            "flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-bold transition-colors",
            liked
              ? "bg-accent-soft text-primary dark:bg-[#161F33] dark:text-accent"
              : "text-ink-muted hover:bg-surface-subtle dark:hover:bg-surface-dark"
          )}
        >
          <IconHeart size={17} stroke={liked ? 2.4 : 1.9} className={liked ? "text-accent" : undefined} />
          {likeCount > 0 ? likeCount : "J'aime"}
        </button>
        <button
          onClick={() => setCommentsOpen(o => !o)}
          aria-expanded={commentsOpen}
          className="flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-bold text-ink-muted transition-colors hover:bg-surface-subtle dark:hover:bg-surface-dark"
        >
          <IconMessageCircle size={17} />
          {post.comments.length > 0 ? `${post.comments.length} commentaire${post.comments.length > 1 ? "s" : ""}` : "Commenter"}
        </button>
        {error && <span className="ml-auto text-xs font-semibold text-semantic-error">{error}</span>}
      </div>

      {/* Fil de commentaires */}
      {commentsOpen && (
        <div className="mt-3 space-y-3 border-l-2 border-line-light pl-4 dark:border-line-dark">
          {post.comments.map(c => (
            <div key={c.id} className="flex items-start gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-[11px] font-extrabold text-primary dark:bg-primary-900 dark:text-accent">
                {c.author.name.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase()}
              </span>
              <div className="min-w-0">
                <p className="text-xs font-bold text-ink-dark dark:text-ink-on-dark">
                  {c.author.name} <span className="font-semibold text-ink-muted">· {c.createdAtLabel}</span>
                </p>
                <p className="mt-0.5 text-sm leading-5 text-slate-700 dark:text-slate-300">{c.body}</p>
              </div>
            </div>
          ))}

          {authed ? (
            <div className="flex items-end gap-2 pt-1">
              <textarea
                value={draft}
                onChange={e => setDraft(e.target.value)}
                rows={2}
                maxLength={500}
                placeholder="Encourage, conseille, débloque… (max 500 caractères)"
                className="w-full resize-none rounded-xl border-2 border-line-light bg-surface-light p-3 text-sm text-ink-dark placeholder:text-ink-muted focus:border-accent focus:outline-none dark:border-line-dark dark:bg-surface-dark dark:text-ink-on-dark"
              />
              <button
                onClick={() => void submitComment()}
                disabled={busy || draft.trim().length < 2}
                aria-label="Envoyer le commentaire"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-accent bg-accent text-primary transition-colors hover:bg-accent-hover hover:border-accent-hover disabled:opacity-40"
              >
                <IconSend size={17} />
              </button>
            </div>
          ) : (
            <p className="flex items-center gap-1.5 rounded-xl border-2 border-dashed border-line-light px-3 py-2.5 text-xs font-semibold text-ink-muted dark:border-line-dark">
              <IconLogin size={14} />
              <a href="/login?next=/community" className="text-primary underline decoration-accent decoration-2 underline-offset-2 dark:text-accent">
                Connecte-toi
              </a>{" "}
              pour commenter et aimer.
            </p>
          )}
        </div>
      )}
    </article>
  );
}

/* ================= Fil complet ================= */
export function CommunityFeed({ posts, authed }: { posts: FeedPost[]; authed: boolean }) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);

  async function submit() {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/community/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim() || undefined, body }),
      });
      if (res.status === 401) {
        window.location.href = "/login?next=/community";
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Erreur");
      setTitle("");
      setBody("");
      setFlash("Publication envoyée ! Elle est visible par toute la communauté.");
      router.refresh();
      setTimeout(() => setFlash(null), 5000);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Composer — publier une avancée */}
      {authed ? (
        <div className="card-flat p-5">
          <h3 className="flex items-center gap-2 text-base font-extrabold text-ink-dark dark:text-ink-on-dark">
            <IconBolt size={18} className="text-accent" /> Partager une avancée
          </h3>
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            maxLength={120}
            placeholder="Titre (optionnel) — ex. « J'ai terminé le chapitre sur les boucles ! »"
            className="mt-3 w-full rounded-xl border-2 border-line-light bg-surface-light px-3.5 py-2.5 text-sm font-semibold text-ink-dark placeholder:font-normal placeholder:text-ink-muted focus:border-accent focus:outline-none dark:border-line-dark dark:bg-surface-dark dark:text-ink-on-dark"
          />
          <textarea
            value={body}
            onChange={e => setBody(e.target.value)}
            rows={4}
            maxLength={2000}
            placeholder="Raconte ta victoire du jour, le concept qui a cliqué, ou pose ta question à la communauté…"
            className="mt-2 w-full resize-none rounded-xl border-2 border-line-light bg-surface-light p-3.5 text-sm text-ink-dark placeholder:text-ink-muted focus:border-accent focus:outline-none dark:border-line-dark dark:bg-surface-dark dark:text-ink-on-dark"
          />
          <div className="mt-2 flex items-center justify-between">
            <span className="text-xs font-semibold text-ink-muted">{body.length}/2 000</span>
            <div className="flex items-center gap-3">
              {error && <span className="text-xs font-semibold text-semantic-error">{error}</span>}
              <Button
                size="sm"
                variant="accent"
                onClick={() => void submit()}
                disabled={busy || body.trim().length < 10}
              >
                <IconSend size={15} /> Publier
              </Button>
            </div>
          </div>
          {flash && (
            <p className="mt-2 flex items-center gap-1.5 text-xs font-bold text-semantic-success">
              <IconCircleCheck size={14} /> {flash}
            </p>
          )}
        </div>
      ) : (
        <div className="card-flat flex flex-wrap items-center justify-between gap-4 p-5">
          <p className="max-w-xl text-sm font-semibold text-ink-muted">
            Connecte-toi pour partager tes avancées, aimer et commenter les publications des autres apprenants.
          </p>
          <Button href="/login?next=/community" variant="accent" size="sm">
            Se connecter
          </Button>
        </div>
      )}

      {/* Publications */}
      {posts.map(p => (
        <PostCard key={p.id} post={p} authed={authed} />
      ))}
    </div>
  );
}
