"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { IconLayoutDashboard, IconLogout, IconSettings, IconUser, IconChevronDown } from "@tabler/icons-react";
import type { SessionPayload } from "@/types/auth";

export function UserMenu({ session }: { session: SessionPayload }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  async function logout() {
    setOpen(false);
    // POST uniquement (jamais déclenché par un prefetch de <Link>)
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const initials = session.name
    .split(" ")
    .map(w => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        className="flex items-center gap-2 rounded-xl border-2 border-slate-300 bg-white px-2.5 py-1.5 text-slate-900 transition-colors hover:border-accent dark:border-slate-700 dark:bg-[#161F33] dark:text-white"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-xs font-bold text-white">
          {initials || "N"}
        </span>
        <span className="hidden max-w-28 truncate text-sm font-semibold sm:block">{session.name}</span>
        <IconChevronDown size={14} />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-56 rounded-xl border-2 border-slate-200 bg-white p-2 shadow-lg dark:border-slate-700 dark:bg-[#111827]">
          <p className="truncate px-3 py-2 text-xs text-slate-500 dark:text-slate-400">{session.email}</p>
          <Link
            href="/dashboard"
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-[#1E293B]"
            onClick={() => setOpen(false)}
          >
            <IconLayoutDashboard size={16} /> Tableau de bord
          </Link>
          <Link
            href="/settings"
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-[#1E293B]"
            onClick={() => setOpen(false)}
          >
            <IconSettings size={16} /> Paramètres
          </Link>
          <Link
            href="/pricing"
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-[#1E293B]"
            onClick={() => setOpen(false)}
          >
            <IconUser size={16} /> Abonnement
          </Link>
          <button
            onClick={() => void logout()}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-semibold text-semantic-error hover:bg-slate-100 dark:hover:bg-[#1E293B]"
          >
            <IconLogout size={16} /> Déconnexion
          </button>
        </div>
      )}
    </div>
  );
}
