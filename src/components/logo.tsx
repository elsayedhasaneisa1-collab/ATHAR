import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  /** render the full wordmark too */
  wordmark?: boolean;
  mono?: boolean;
}

/**
 * ATHAR logo — hand-drawn storybook mark:
 * open book + palm branch + small sun. Original SVG, not a stock icon.
 */
export function AthenaMark({ className, mono = false }: { className?: string; mono?: boolean }) {
  const ink = mono ? "currentColor" : "#765238";
  const gold = mono ? "currentColor" : "#D6A84F";
  const palm = mono ? "currentColor" : "#354436";
  return (
    <svg viewBox="0 0 120 96" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
      {/* sun */}
      <circle cx="84" cy="20" r="11" fill={gold} stroke={ink} strokeWidth="2.5" />
      {/* rays */}
      <g stroke={gold} strokeWidth="2.5" strokeLinecap="round">
        <line x1="84" y1="2" x2="84" y2="6.5" />
        <line x1="104" y1="20" x2="99.5" y2="20" />
        <line x1="72" y1="4" x2="75.5" y2="9" />
        <line x1="96" y1="6" x2="92.5" y2="10.5" />
      </g>
      {/* palm branch */}
      <path
        d="M44 88 C47 66 52 52 62 38"
        stroke={palm}
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      <g stroke={palm} strokeWidth="3.4" strokeLinecap="round" fill="none">
        <path d="M62 38 C54 30 44 30 38 34" />
        <path d="M62 38 C64 28 72 22 80 22" />
        <path d="M62 38 C70 36 78 38 84 44" />
        <path d="M62 38 C56 36 48 40 46 46" />
        <path d="M62 38 C60 44 58 50 50 54" />
      </g>
      {/* open book */}
      <path
        d="M8 64 C22 56 38 56 56 66 C74 56 92 56 112 64 L112 82 C92 74 74 74 56 84 C38 74 22 74 8 82 Z"
        fill={mono ? "none" : "#F6EBDD"}
        stroke={ink}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M56 66 L56 84"
        stroke={ink}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* text lines */}
      <g stroke={mono ? "currentColor" : "#C8A477"} strokeWidth="2" strokeLinecap="round">
        <path d="M16 68 C26 64 34 64 44 68.5" />
        <path d="M16 74 C26 70.5 34 70.5 44 74.5" />
        <path d="M68 68.5 C78 64 86 64 96 68" />
        <path d="M68 74.5 C78 70.5 86 70.5 96 74" />
      </g>
    </svg>
  );
}

/** Full logo with wordmark — ATHAR / أَثَر */
export function Logo({ className, mono = false, size = "md" }: LogoProps & { size?: "sm" | "md" | "lg" }) {
  const mark = size === "lg" ? "h-16 w-20" : size === "sm" ? "h-9 w-12" : "h-11 w-14";
  const text = size === "lg" ? "text-5xl" : size === "sm" ? "text-xl" : "text-2xl";
  return (
    <span className={cn("inline-flex items-center gap-3 select-none", className)}>
      <AthenaMark className={mark} mono={mono} />
      <span className="flex flex-col leading-none">
        <span className={cn("font-en-title tracking-[0.28em] text-inherit", mono && "text-current", text)} style={{ color: mono ? "currentColor" : "#765238" }}>
          ATHAR
        </span>
        <span className="font-display text-gold" style={{ fontSize: size === "lg" ? "1.35rem" : "0.95rem", color: mono ? "currentColor" : "#D6A84F" }}>
          أَثَر
        </span>
      </span>
    </span>
  );
}

/** Monochrome / light / dark variants live here */
export function LogoIcon({ className, light = false }: { className?: string; light?: boolean }) {
  return <AthenaMark className={cn("h-10 w-12", className)} mono={false} />;
}
