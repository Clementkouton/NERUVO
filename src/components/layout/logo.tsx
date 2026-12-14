import Link from "next/link";
import { cn } from "@/lib/utils";

interface Props {
  /**
   * light = logo pour fond clair, dark = logo pour fond navy,
   * auto = bascule automatique selon le thème (classes dark:).
   */
  variant?: "light" | "dark" | "auto";
  className?: string;
  href?: string;
  width?: number;
}

export function Logo({ variant = "light", className, href = "/", width = 132 }: Props) {
  const h = Math.round((width * 100) / 384);
  if (variant === "auto") {
    return (
      <Link href={href} className={cn("inline-flex shrink-0 items-center", className)} aria-label="NERUVO — accueil">
        {/* eslint-disable @next/next/no-img-element */}
        <img src="/images/logo-light.png" alt="NERUVO" width={width} height={h} className="block dark:hidden" />
        <img src="/images/logo-dark.png" alt="NERUVO" width={width} height={h} className="hidden dark:block" />
      </Link>
    );
  }
  return (
    <Link href={href} className={cn("inline-flex shrink-0 items-center", className)} aria-label="NERUVO — accueil">
      {/* eslint-disable @next/next/no-img-element */}
      <img
        src={variant === "light" ? "/images/logo-light.png" : "/images/logo-dark.png"}
        alt="NERUVO"
        width={width}
        height={h}
      />
    </Link>
  );
}

export function LogoMark({ size = 32, className }: { size?: number; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src="/images/icon-mark.png" alt="NERUVO" width={size} height={size} className={className} />
  );
}
