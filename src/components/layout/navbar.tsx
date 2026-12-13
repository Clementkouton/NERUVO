import Link from "next/link";
import { getSession } from "@/lib/session";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { UserMenu } from "./user-menu";
import { Button } from "@/components/ui/button";

const LINKS = [
  { href: "/courses", label: "Parcours" },
  { href: "/pricing", label: "Tarifs" },
  { href: "/#mentor", label: "Mentor IA" },
  { href: "/#faq", label: "FAQ" },
];

export async function Navbar() {
  const session = await getSession();
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-[#090D16]/95">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo variant="auto" width={118} />
        <div className="hidden items-center gap-1 md:flex">
          {LINKS.map(l => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-[#111827]"
            >
              {l.label}
            </Link>
          ))}
        </div>
        <div className="flex items-center gap-2.5">
          <ThemeToggle />
          {session ? (
            <UserMenu session={session} />
          ) : (
            <>
              <Button href="/login" variant="ghost" size="sm" className="text-slate-800 dark:text-slate-100 dark:hover:bg-[#111827]">
                Connexion
              </Button>
              <Button href="/register" variant="accent" size="sm">
                Commencer
              </Button>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
