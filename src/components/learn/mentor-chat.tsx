"use client";

// Panneau Mentor IA — streaming SSE vers /api/mentor/chat (Groq).
// Sélecteur de modèle discret dans le header (GPT-OSS 120B / 20B / Qwen3 27B)
// : le serveur bascule automatiquement si un modèle renvoie 404/429.
// V3 « hyper-contextuel » : actions contextuelles (Analyser mon code /
// Déboguer l'erreur / Exemple similaire) + contexte IDE complet transmis
// silencieusement à chaque message (code, sortie console, erreur).
import { useState } from "react";
import {
  IconChevronDown,
  IconMessageCircle,
  IconSend,
  IconSparkles,
  IconSearch,
  IconBug,
  IconCopy,
} from "@/lib/icons";

import { cn } from "@/lib/utils";
import { GROQ_MODELS, DEFAULT_GROQ_MODEL, type GroqModelOption } from "@/lib/groq-models";

interface Msg { role: "user" | "assistant"; content: string }
type MentorMode = "chat" | "analyze" | "debug" | "example";

interface Props {
  courseSlug: string;
  chapterSlug: string;
  lessonSlug: string;
  lastError: string;
  /** Fournit le code courant, la dernière sortie console et l'erreur de l'IDE (contexte Mentor). */
  getContext: () => { code: string; error: string; output: string };
}

const ACTION_LABEL: Record<Exclude<MentorMode, "chat">, string> = {
  analyze: "Analyser mon code",
  debug: "Déboguer l'erreur",
  example: "Exemple similaire",
};

export function MentorChat({ courseSlug, chapterSlug, lessonSlug, lastError, getContext }: Props) {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState("");
  const [model, setModel] = useState<string>(DEFAULT_GROQ_MODEL);
  const [modelMenuOpen, setModelMenuOpen] = useState(false);
  const [modelLabel, setModelLabel] = useState<string>(GROQ_MODELS[0]?.label ?? "Groq");

  function pickModel(option: GroqModelOption) {
    setModel(option.id);
    setModelLabel(option.label);
    setModelMenuOpen(false);
  }

  async function send(mode: MentorMode = "chat", presetText?: string) {
    const text = (presetText ?? input).trim();
    if (!text || streaming) return;
    if (mode === "chat" && !input.trim()) return;
    setInput("");
    setError("");
    const history: Msg[] = [...messages, { role: "user", content: text }];
    setMessages([...history, { role: "assistant", content: "" }]);
    setStreaming(true);
    const { code: currentCode, error: ctxError, output: ctxOutput } = getContext();
    try {
      const res = await fetch("/api/mentor/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseSlug, chapterSlug, lessonSlug,
          currentCode,
          lastOutput: [ctxOutput, ctxError].filter(Boolean).join("\n") || lastError,
          mode,
          model,
          messages: history.slice(-8),
        }),
      });
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({ error: "Mentor indisponible" }));
        throw new Error(data.error ?? "Mentor indisponible");
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        for (const line of chunk.split("\n")) {
          if (!line.startsWith("data: ")) continue;
          const payload = line.slice(6).trim();
          if (payload === "[DONE]") continue;
          try {
            const parsed = JSON.parse(payload) as { delta?: string; error?: string; model?: string };
            if (parsed.error) throw new Error(parsed.error);
            if (parsed.model) setModelLabel(parsed.model);
            if (parsed.delta) {
              acc += parsed.delta;
              setMessages(m => {
                const copy = [...m];
                copy[copy.length - 1] = { role: "assistant", content: acc };
                return copy;
              });
            }
          } catch {
            /* chunk incomplet : ignoré */
          }
        }
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur Mentor");
      setMessages(m => (m[m.length - 1]?.content === "" ? m.slice(0, -1) : m));
    } finally {
      setStreaming(false);
    }
  }

  const hasError = Boolean(getContext().error || lastError);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center gap-2.5 border-b-2 border-line-light px-4 py-3 dark:border-line-dark">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white">
          <IconMessageCircle size={16} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-extrabold">Mentor IA</p>
          <p className="text-[11px] font-semibold text-semantic-success">● Groq {modelLabel} — streaming</p>
        </div>
        {/* Sélecteur de modèle Groq discret (1 clic) */}
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setModelMenuOpen(o => !o)}
            aria-label="Choisir le modèle Groq du Mentor"
            title="Choisir le modèle Groq du Mentor"
            className="flex items-center gap-1 rounded-lg border-2 border-line-light bg-surface-subtle px-2 py-1 text-[11px] font-bold text-ink-muted transition-colors hover:border-accent hover:text-primary dark:border-line-dark dark:bg-surface-dark dark:text-ink-dark-muted dark:hover:text-accent"
          >
            <IconSparkles size={12} className="text-accent" />
            {modelLabel}
            <IconChevronDown size={12} />
          </button>
          {modelMenuOpen && (
            <div className="absolute right-0 top-full z-30 mt-1.5 w-52 rounded-xl border-2 border-line-light bg-surface-light p-1.5 shadow-lg dark:border-line-dark dark:bg-surface-dark-subtle">
              {GROQ_MODELS.map(option => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => pickModel(option)}
                  className={cn(
                    "flex w-full flex-col rounded-lg px-2.5 py-1.5 text-left transition-colors hover:bg-surface-subtle dark:hover:bg-line-dark",
                    option.id === model && "bg-surface-subtle dark:bg-line-dark"
                  )}
                >
                  <span className="flex items-center justify-between text-xs font-extrabold">
                    {option.label}
                    {option.id === model && <span className="text-accent">●</span>}
                  </span>
                  <span className="text-[10.5px] font-medium text-ink-muted">{option.hint}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
        {messages.length === 0 && (
          <div className="rounded-xl border-2 border-dashed border-line-light p-4 text-[13px] leading-6 text-ink-muted dark:border-line-dark">
            <p className="font-bold text-primary dark:text-accent">Ton mentor socratique est là.</p>
            <p className="mt-1">
              Il connaît ta leçon, ton code et ta console. Décris ton problème ou utilise les actions ci-dessous —
              il te guide <strong>sans jamais donner la solution complète</strong>.
            </p>
            <p className="mt-2 text-xs">Exemples : « Pourquoi ma boucle affiche-t-elle 6 fois ? », « C&apos;est quoi une f-string ? »</p>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
            <div
              className={cn(
                "max-w-[92%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-[13px] leading-6",
                m.role === "user"
                  ? "rounded-br-sm bg-primary text-white"
                  : "rounded-bl-sm border-2 border-line-light bg-surface-subtle text-ink-dark dark:border-line-dark dark:bg-surface-dark dark:text-ink-on-dark"
              )}
            >
              {m.content || <span className="inline-block h-4 w-2 animate-pulse bg-accent" />}
            </div>
          </div>
        ))}
        {error && <p className="rounded-xl border-2 border-semantic-error px-3 py-2 text-xs font-semibold text-semantic-error">{error}</p>}
      </div>

      {/* Actions contextuelles */}
      <div className="border-t-2 border-line-light px-3 pt-3 dark:border-line-dark">
        <p className="mb-1.5 text-[10.5px] font-extrabold uppercase tracking-wide text-ink-muted">Actions contextuelles</p>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            disabled={streaming}
            onClick={() => void send("analyze", "Analyse mon code actuel ligne par ligne : dis-moi précisément ce qui bloque sans révéler la solution.")}
            className="flex items-center gap-1.5 rounded-lg border-2 border-line-light bg-surface-subtle px-2.5 py-1.5 text-[11px] font-bold text-primary transition-colors hover:border-accent disabled:opacity-40 dark:border-line-dark dark:bg-surface-dark dark:text-accent"
          >
            <IconSearch size={13} /> Analyser mon code
          </button>
          <button
            type="button"
            disabled={streaming || !hasError}
            onClick={() => void send("debug", "Explique l'erreur de ma console : cause exacte en français simple et comment la corriger, sans donner la solution complète.")}
            title={hasError ? "Expliquer la dernière erreur" : "Aucune erreur détectée — exécute ton code d'abord"}
            className={cn(
              "flex items-center gap-1.5 rounded-lg border-2 px-2.5 py-1.5 text-[11px] font-bold transition-colors disabled:opacity-40",
              hasError
                ? "border-semantic-error bg-semantic-error/10 text-semantic-error hover:bg-semantic-error/20 animate-pulse"
                : "border-line-light bg-surface-subtle text-ink-muted dark:border-line-dark dark:bg-surface-dark dark:text-ink-dark-muted"
            )}
          >
            <IconBug size={13} /> Déboguer l&apos;erreur
          </button>
          <button
            type="button"
            disabled={streaming}
            onClick={() => void send("example", "Donne-moi un mini-exemple sur un autre thème qui illustre la même syntaxe ou le même concept, par analogie.")}
            className="flex items-center gap-1.5 rounded-lg border-2 border-line-light bg-surface-subtle px-2.5 py-1.5 text-[11px] font-bold text-primary transition-colors hover:border-accent disabled:opacity-40 dark:border-line-dark dark:bg-surface-dark dark:text-accent"
          >
            <IconCopy size={13} /> Exemple similaire
          </button>
        </div>
      </div>

      <div className="p-3">
        <div className="flex items-end gap-2">
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => {
              if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                e.preventDefault();
                void send("chat");
              }
            }}
            placeholder="Pose ta question… (Ctrl+↵ pour envoyer)"
            rows={2}
            className="min-h-11 flex-1 resize-none rounded-xl border-2 border-line-light bg-surface-subtle px-3 py-2 text-[13px] leading-6 focus:border-accent focus:outline-none dark:border-line-dark dark:bg-surface-dark"
          />
          <button
            onClick={() => void send("chat")}
            disabled={streaming || !input.trim()}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-accent bg-accent text-primary hover:bg-accent-hover disabled:opacity-40"
            aria-label="Envoyer au Mentor"
          >
            <IconSend size={17} />
          </button>
        </div>
      </div>
    </div>
  );
}
