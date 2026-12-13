import { cn } from "@/lib/utils";

interface Props extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
}

export function Input({ label, error, icon, className, id, ...rest }: Props) {
  const inputId = id ?? rest.name;
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="mb-1.5 block text-sm font-semibold text-slate-800 dark:text-slate-100">
          {label}
        </label>
      )}
      <div className="relative">
        {icon && <span className="pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2 text-slate-400 dark:text-slate-500">{icon}</span>}
        <input
          id={inputId}
          className={cn(
            "w-full rounded-xl border-2 border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900",
            "placeholder:text-slate-400 focus:border-accent focus:outline-none transition-colors",
            "dark:border-slate-700 dark:bg-[#161F33] dark:text-white dark:placeholder:text-slate-500",
            icon && "pl-10",
            error && "border-semantic-error dark:border-semantic-error",
            className
          )}
          {...rest}
        />
      </div>
      {error && <p className="mt-1.5 text-xs font-medium text-semantic-error">{error}</p>}
    </div>
  );
}
