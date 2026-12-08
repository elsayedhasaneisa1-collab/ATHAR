import Link from "next/link";
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "icon" | "destructive";

const variants: Record<Variant, string> = {
  primary:
    "bg-gradient-to-b from-[#e2bb6d] via-[#d6a84f] to-[#b98a3a] text-[#2c2416] border-2 border-[#8a6a34] shadow-[0_10px_24px_-8px_rgba(188,138,53,0.55),inset_0_1px_0_rgba(255,255,255,0.55)] hover:brightness-[1.06]",
  secondary:
    "bg-[#fdf6ea] text-[#765238] border-2 border-[#c8a477] shadow-[0_4px_14px_-6px_rgba(118,82,56,0.35)] hover:border-[#765238] hover:bg-[#f9ecd6]",
  ghost:
    "bg-transparent text-[#765238] border-2 border-transparent hover:border-[#d9c3a0] hover:bg-[#f3e6d0]",
  icon:
    "bg-[#fdf6ea] text-[#765238] border-2 border-[#d9c3a0] hover:border-[#765238] hover:bg-[#f3e6d0]",
  destructive:
    "bg-[#b4553d] text-[#fdf3e7] border-2 border-[#7e3322] shadow-[0_10px_24px_-10px_rgba(140,60,38,0.6)] hover:brightness-110",
};

const sizes: Record<string, string> = {
  sm: "px-4 py-2 text-sm gap-1.5",
  md: "px-6 py-3 text-base gap-2",
  lg: "px-8 py-4 text-lg gap-2.5",
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  href?: string;
  icon?: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", size = "md", loading, href, icon, className, children, disabled, ...rest },
  ref
) {
  const classes = cn(
    "pressable inline-flex items-center justify-center font-sub font-bold rounded-2xl transition-all duration-200 select-none",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#765238]",
    variants[variant],
    sizes[size],
    (disabled || loading) && "opacity-60 cursor-not-allowed pointer-events-none",
    className
  );

  if (href) {
    // eslint-disable-next-line @next/next/no-html-link-for-pages
    return (
      <Link href={href} className={classes} aria-disabled={disabled || loading} onClick={(e) => disabled || loading ? e.preventDefault() : undefined}>
        {loading ? <span className="u-loader !w-5 !h-5" aria-hidden="true"><span className="camel" /></span> : icon}
        {children}
      </Link>
    );
  }
  return (
    <button ref={ref} disabled={disabled || loading} className={classes} {...rest}>
      {loading ? <span className="u-loader !w-5 !h-5" aria-hidden="true"><span className="camel" /></span> : icon}
      {children}
    </button>
  );
});

/** Icon-only button */
export function IconButton({ className, label, children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      aria-label={label}
      title={label}
      className={cn(
        "pressable inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-[#fdf6ea] border-2 border-[#d9c3a0] text-[#765238] hover:border-[#765238] hover:bg-[#f3e6d0] transition-all",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#765238]",
        className
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
