import type { Metadata } from "next";
import {
  IconTrophy,
  IconFlame,
  IconCrown,
  IconBolt,
  IconMedal,
} from "@/lib/icons";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Classement XP" };

const PAGE_SIZE = 20;

/** Podium — cartes unies #0A1D56 / #FFA500 (flat, zéro dégradé). */
function Podium({ top }: { top: { id: string; name: string; username: string; xp: number; level: number; streak: number; isPro: boolean }[] }) {
  const [first, second, third] = top;
  const card = (
    p: typeof first | undefined,
    rank: number,
    highlight: boolean,
    order: string
  ) => {
    if (!p) return <div className={order} />;
    const initials = p.name.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase();
    return (
      <div
        className={cn(
          "flex flex-col items-center rounded-xl border-2 p-5 text-center",
          order,
          rank === 1
            ? "border-accent bg-primary text-white dark:bg-accent dark:text-[#0A1D56]"
            : "border-slate-200 bg-white text-slate-900 dark:border-slate-800 dark:bg-[#111827] dark:text-white"
        )}
      >
        <span
          className={cn(
            "flex h-8 w-8 items-center justify-center rounded-full font-extrabold",
            rank === 1 ? "bg-accent text-primary dark:bg-[#0A1D56] dark:text-accent" : "bg-primary text-white dark:bg-accent dark:text-[#0A1D56]"
          )}
        >
          {rank}
        </span>
        <span
          className={cn(
            "mt-3 flex h-14 w-14 items-center justify-center rounded-2xl text-lg font-extrabold",
            rank === 1 ? "bg-accent text-primary dark:bg-[#0A1D56] dark:text-accent" : "bg-primary text-white dark:bg-accent dark:text-[#0A1D56]"
          )}
        >
          {initials}
        </span>
        <p className="mt-2.5 max-w-full truncate text-sm font-extrabold">{p.name}</p>
        <p className={cn("text-[11px] font-semibold", rank === 1 ? "text-accent dark:text-[#0A1D56]" : "text-slate-500 dark:text-slate-400")}>
          @{p.username}
        </p>
        <p className={cn("mt-2 flex items-center gap-1 text-xl font-extrabold", rank === 1 ? "text-accent dark:text-[#0A1D56]" : "text-primary dark:text-accent")}>
          <IconBolt size={16} /> {p.xp.toLocaleString("fr-FR")} XP
        </p>
        <p className={cn("mt-1 flex items-center gap-3 text-[11px] font-bold", rank === 1 ? "text-white/80 dark:text-[#0A1D56]/70" : "text-slate-500 dark:text-slate-400")}>
          <span>Niveau {p.level}</span>
          <span className="flex items-center gap-0.5"><IconFlame size={12} /> {p.streak}j</span>
        </p>
      </div>
    );
  };

  return (
    <div className="grid grid-cols-3 items-end gap-3 sm:gap-4">
      {card(second, 2, false, "order-1")}
      {card(first, 1, true, "order-2")}
      {card(third, 3, false, "order-3")}
    </div>
  );
}

export default async function LeaderboardPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const session = await getSession();
  if (!session) return null;
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page ?? "1") || 1);

  const totalUsers = await prisma.user.count();
  const totalPages = Math.max(1, Math.ceil(totalUsers / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const users = await prisma.user.findMany({
    orderBy: [{ xp: "desc" }, { streak: "desc" }, { createdAt: "asc" }],
    select: { id: true, name: true, username: true, xp: true, level: true, streak: true, isPro: true },
  });

  const podium = users.slice(0, 3);
  const start = (safePage - 1) * PAGE_SIZE;
  const table = users.slice(start, start + PAGE_SIZE);

  return (
    <div className="mx-auto max-w-5xl">
      <div>
        <h2 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900 dark:text-white">
          <IconTrophy size={24} className="text-accent" /> Classement communautaire
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {totalUsers} apprenant(s) classé(s) par XP total, puis par streak. Les rangs proviennent directement de la
          table User PostgreSQL — mets-toi en avant en validant des leçons et des projets.
        </p>
      </div>

      {/* Podium Top 3 */}
      <div className="mt-6">
        <Podium top={podium} />
      </div>

      {/* Tableau classé */}
      <div className="mt-8 overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111827]">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:text-slate-400">
              <th className="px-4 py-3">Rang</th>
              <th className="px-4 py-3">Apprenant</th>
              <th className="px-4 py-3">Niveau</th>
              <th className="px-4 py-3">Streak</th>
              <th className="px-4 py-3 text-right">XP total</th>
            </tr>
          </thead>
          <tbody>
            {table.map((u, i) => {
              const rank = start + i + 1;
              const isMe = u.id === session.id;
              return (
                <tr
                  key={u.id}
                  className={cn(
                    "border-b border-slate-100 last:border-0 dark:border-slate-800/60",
                    isMe && "bg-accent-soft dark:bg-[#161F33]"
                  )}
                >
                  <td className="px-4 py-3 font-extrabold text-slate-700 dark:text-slate-200">
                    <span className="flex items-center gap-1.5">
                      {rank <= 3 ? <IconMedal size={15} className="text-accent" /> : null}
                      #{rank}
                      {isMe && <span className="ml-1 rounded-md bg-primary px-1.5 py-0.5 text-[10px] font-bold text-white dark:bg-accent dark:text-[#0A1D56]">toi</span>}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-[11px] font-bold text-white dark:bg-accent dark:text-[#0A1D56]">
                        {u.name.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase()}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-bold text-slate-900 dark:text-white">{u.name}</p>
                        <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">@{u.username}</p>
                      </div>
                      {u.isPro && <IconCrown size={15} className="shrink-0 text-accent" />}
                    </div>
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-600 dark:text-slate-300">Niv. {u.level}</td>
                  <td className="px-4 py-3">
                    <span className="flex items-center gap-1 font-semibold text-slate-600 dark:text-slate-300">
                      <IconFlame size={13} className="text-accent" /> {u.streak} j
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-extrabold text-primary dark:text-accent">
                    {u.xp.toLocaleString("fr-FR")} XP
                  </td>
                </tr>
              );
            })}
            {table.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-slate-500 dark:text-slate-400">
                  Aucun apprenant sur cette page.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-4 flex items-center justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
            <a
              key={p}
              href={`/leaderboard?page=${p}`}
              className={cn(
                "rounded-lg border-2 px-3 py-1.5 text-sm font-bold",
                p === safePage
                  ? "border-primary bg-primary text-white dark:border-accent dark:bg-accent dark:text-[#0A1D56]"
                  : "border-slate-200 bg-white text-slate-700 hover:border-accent dark:border-slate-700 dark:bg-[#111827] dark:text-slate-300"
              )}
            >
              {p}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
