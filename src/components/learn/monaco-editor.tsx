"use client";

// Éditeur Monaco (thèmes NERUVO) avec fallback textarea si le CDN est indisponible.
import { useEffect, useRef, useState } from "react";
import Editor, { type OnMount, type BeforeMount } from "@monaco-editor/react";

const THEME_DARK = "neruvo-dark";
const THEME_LIGHT = "neruvo-light";

const defineThemes: BeforeMount = monaco => {
  monaco.editor.defineTheme(THEME_DARK, {
    base: "vs-dark",
    inherit: true,
    rules: [
      { token: "keyword", foreground: "FFA500" },
      { token: "string", foreground: "4ADE80" },
      { token: "number", foreground: "60A5FA" },
      { token: "comment", foreground: "64748B", fontStyle: "italic" },
      { token: "type", foreground: "FFFFFF" },
      { token: "identifier", foreground: "F1F5F9" },
    ],
    colors: {
      "editor.background": "#090D16",
      "editorLineNumber.foreground": "#334155",
      "editorLineNumber.activeForeground": "#FFA500",
      "editor.selectionBackground": "#122D7E",
      "editor.lineHighlightBackground": "#111827",
      "editorCursor.foreground": "#FFA500",
    },
  });
  monaco.editor.defineTheme(THEME_LIGHT, {
    base: "vs",
    inherit: true,
    rules: [
      { token: "keyword", foreground: "0A1D56" },
      { token: "string", foreground: "16A34A" },
      { token: "number", foreground: "2563EB" },
      { token: "comment", foreground: "5B6B85", fontStyle: "italic" },
    ],
    colors: {
      "editor.background": "#FFFFFF",
      "editorLineNumber.foreground": "#5B6B85",
      "editorLineNumber.activeForeground": "#0A1D56",
      "editor.selectionBackground": "#DCE4FA",
      "editor.lineHighlightBackground": "#F4F6FA",
      "editorCursor.foreground": "#FFA500",
    },
  });
};

const MONACO_OPTIONS = {
  fontSize: 13.5,
  fontFamily: "'JetBrains Mono', monospace",
  minimap: { enabled: false },
  scrollBeyondLastLine: false,
  automaticLayout: true,
  tabSize: 4,
  lineNumbersMinChars: 3,
  padding: { top: 12, bottom: 12 },
  renderLineHighlight: "line" as const,
  scrollbar: { verticalScrollbarSize: 8, horizontalScrollbarSize: 8 },
};

interface Props {
  value: string;
  language: string;
  onChange: (v: string) => void;
  dark: boolean;
}

export function CodeEditor({ value, language, onChange, dark }: Props) {
  const mountedRef = useRef(false);
  const [fallback, setFallback] = useState(false);
  const [ready, setReady] = useState(false);
  const theme = dark ? THEME_DARK : THEME_LIGHT;

  useEffect(() => {
    const t = setTimeout(() => {
      if (!mountedRef.current) setFallback(true); // CDN Monaco injoignable
    }, 12_000);
    return () => clearTimeout(t);
  }, []);

  const onMount: OnMount = () => {
    mountedRef.current = true;
    setReady(true);
  };

  if (fallback) {
    return (
      <textarea
        value={value}
        onChange={e => onChange(e.target.value)}
        spellCheck={false}
        className="h-full w-full resize-none bg-surface-dark p-4 font-mono text-[13px] leading-6 text-ink-on-dark outline-none"
      />
    );
  }

  return (
    <div className="relative h-full" data-ready={ready ? "1" : "0"}>
      <Editor
        key={`${language}-${dark ? "d" : "l"}`}
        height="100%"
        language={language}
        value={value}
        theme={theme}
        beforeMount={defineThemes}
        onMount={onMount}
        onChange={v => onChange(v ?? "")}
        loading={<p className="p-4 text-sm text-ink-dark-muted">Chargement de l&apos;éditeur Monaco (CDN)…</p>}
        options={MONACO_OPTIONS}
      />
    </div>
  );
}
