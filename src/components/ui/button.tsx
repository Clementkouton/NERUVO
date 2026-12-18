import Link from "next/link";
import { cn } from "@/lib/utils";

type Variant = "primary" | "accent" | "outline" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

const VARIANTS: Record<Variant, string> = {
  // Couleurs unies, hover solide — aucun dégradé
  primary: "bg-primary text-white border-2 border-primary hover:bg-primary-hover",
  accent: "bg-accent text-primary border-2 border-accent hover:bg-accent-hover hover:border-accent-hover",
  outline: "bg-transparent text-primary border-2 border-primary hover:bg-primary-50",
  ghost: "bg-transparent text-ink-dark border-2 border-transparent hover:bg-surface-subtle",
  danger: "bg-semantic-error text-white border-2 border-semantic-error hover:opacity-90",
};

const SIZES: Record<Size, string> = {
  sm: "px-3 py-1.5 text-sm",
  md: "px-5 py-2.5 text-sm",
  lg: "px-7 py-3.5 text-base",
};

const BASE =
  "inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-50 disabled:pointer-events-none cursor-pointer";

interface Props extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  href?: string;
}

export function Button({ variant = "primary", size = "md", href, className, children, ...rest }: Props) {
  const classes = cn(BASE, VARIANTS[variant], SIZES[size], className);
  if (href) {
    // Transmet onClick au Link aussi (fermeture du tiroir mobile, etc.).
    const handleClick = rest.onClick as React.MouseEventHandler<HTMLAnchorElement> | undefined;
    return (
      <Link href={href} className={classes} onClick={handleClick}>
        {children}
      </Link>
    );
  }
  return (
    <button className={classes} {...rest}>
      {children}
    </button>
  );
}
