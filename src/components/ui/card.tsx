import { cn } from "@/lib/utils";

export function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("card-flat p-6", className)}>{children}</div>;
}

export function CardTitle({ className, children }: { className?: string; children: React.ReactNode }) {
  return <h3 className={cn("text-lg font-bold", className)}>{children}</h3>;
}

export function Chip({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-lg border-2 border-line-light bg-surface-subtle px-2.5 py-0.5 text-xs font-semibold text-ink-muted",
        className
      )}
    >
      {children}
    </span>
  );
}

/** Barre de progression unie (flat) — largeur en %, couleur de fond pleine. */
export function ProgressBar({ pct, className, barClassName }: { pct: number; className?: string; barClassName?: string }) {
  const clamped = Math.max(0, Math.min(100, Math.round(pct)));
  return (
    <div className={cn("h-2.5 w-full rounded-full bg-line-light overflow-hidden", className)}>
      <div className={cn("xp-fill h-full rounded-full bg-accent", barClassName)} style={{ width: `${clamped}%` }} />
    </div>
  );
}
