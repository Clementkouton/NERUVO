"use client";

import { useEffect, useState } from "react";
import { IconMoon, IconSun } from "@tabler/icons-react";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }: { className?: string }) {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  function toggle() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try { localStorage.setItem("neruvo-theme", next ? "dark" : "light"); } catch {}
  }

  return (
    <button
      onClick={toggle}
      aria-label={dark ? "Passer en thème clair" : "Passer en thème sombre"}
      className={cn(
        "inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 border-line-light bg-surface-light text-ink-dark transition-colors hover:bg-surface-subtle",
        "dark:border-line-dark dark:bg-surface-dark-subtle dark:text-accent dark:hover:bg-line-dark",
        className
      )}
    >
      {dark ? <IconSun size={18} stroke={2} /> : <IconMoon size={18} stroke={2} />}
    </button>
  );
}
