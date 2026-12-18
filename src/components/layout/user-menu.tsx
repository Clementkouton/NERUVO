"use client";

import { useEffect, useRef, useState } from "react";
import {
  IconUser,
  IconCertificate,
  IconCrown,
  IconSettings,
  IconLogout,
  IconChevronDown,
} from "@/lib/icons";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { cn } from "@/lib/utils";
import type { SessionPayload } from "@/types/auth";

interface UserMenuProps {
  session: SessionPayload & { isProActive?: boolean };
}

export function UserMenu({ session }: UserMenuProps) {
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

  // Initiales de l'avatar (ex : « KOUTON Clément » → « KC »).
  const initials = session.name
    .split(" ")
    .map(w => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const itemCls =
    "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-[#1E293B]";

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        aria-label="Menu utilisateur"
        className="flex items-center gap-2 rounded-xl border-2 border-slate-300 bg-white px-2 py-1.5 text-slate-900 transition-colors hover:border-accent dark:border-slate-700 dark:bg-[#161F33] dark:text-white"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-xs font-bold text-accent">
          {initials || "N"}
        </span>
        <span className="hidden max-w-28 truncate text-sm font-semibold sm:block">{session.name}</span>
        <IconChevronDown size={14} className={cn("transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-60 rounded-xl border-2 border-slate-200 bg-white p-2 shadow-lg dark:border-slate-700 dark:bg-[#111827]">
          {/* Identité + plan */}
          <div className="border-b border-slate-200 px-3 py-2.5 dark:border-slate-800">
            <p className="truncate text-sm font-bold text-slate-900 dark:text-white">{session.name}</p>
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">{session.email}</p>
            <span
              className={cn(
                "mt-2 inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide",
                session.isProActive
                  ? "bg-accent text-primary"
                  : "bg-slate-100 text-slate-500 dark:bg-[#1E293B] dark:text-slate-400"
              )}
            >
              {session.isProActive ? "👑 Plan Pro actif" : "Plan gratuit"}
            </span>
          </div>

          <Link href="/settings#profil" className={itemCls} onClick={() => setOpen(false)}>
            <IconUser size={16} /> Profil
          </Link>
          <Link href="/certificates" className={itemCls} onClick={() => setOpen(false)}>
            <IconCertificate size={16} /> Certificats
          </Link>
          <Link href="/pricing" className={itemCls} onClick={() => setOpen(false)}>
            <IconCrown size={16} /> Abonnement Pro
          </Link>
          <Link href="/settings" className={itemCls} onClick={() => setOpen(false)}>
            <IconSettings size={16} /> Paramètres
          </Link>
          <button
            onClick={() => void logout()}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-semibold text-semantic-error transition-colors hover:bg-slate-100 dark:hover:bg-[#1E293B]"
          >
            <IconLogout size={16} /> Déconnexion
          </button>
        </div>
      )}
    </div>
  );
}
