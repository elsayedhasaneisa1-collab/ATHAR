import { cn } from "@/lib/utils";

/**
 * Desert storybook scene — dunes, palm, low sun.
 * Reused across landing, auth pages, 404/403/500, offline, maintenance.
 */
export function DesertScene({ className, variant = "wide" }: { className?: string; variant?: "wide" | "card" | "icon" }) {
  return (
    <svg
      viewBox="0 0 1200 620"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("w-full h-full", className)}
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f9ecce" />
          <stop offset="42%" stopColor="#f2d6a0" />
          <stop offset="72%" stopColor="#e2ab6d" />
          <stop offset="100%" stopColor="#c98a52" />
        </linearGradient>
        <linearGradient id="sun" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fde7b8" />
          <stop offset="100%" stopColor="#d6a84f" />
        </linearGradient>
        <linearGradient id="duneFar" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e3b378" />
          <stop offset="100%" stopColor="#d29a63" />
        </linearGradient>
        <linearGradient id="duneMid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c78f5a" />
          <stop offset="100%" stopColor="#a96e3f" />
        </linearGradient>
        <linearGradient id="duneNear" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7a5236" />
          <stop offset="100%" stopColor="#4c3323" />
        </linearGradient>
        <filter id="soft" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
      </defs>

      <rect width="1200" height="620" fill="url(#sky)" />

      {/* sun glow + sun */}
      <circle cx="600" cy="330" r="200" fill="#f7d98f" opacity="0.5" filter="url(#soft)" />
      <circle cx="600" cy="330" r="120" fill="url(#sun)" stroke="#765238" strokeWidth="3" />

      {/* dunes */}
      <path d="M-100 400 C 220 320 430 380 640 392 C 850 402 1060 342 1300 392 L1300 620 L-100 620 Z" fill="url(#duneFar)" />
      <path d="M-100 470 C 160 410 420 470 700 452 C 940 438 1120 486 1300 446 L1300 620 L-100 620 Z" fill="url(#duneMid)" />
      <path d="M-100 540 C 180 486 520 556 780 522 C 1000 498 1180 548 1300 522 L1300 620 L-100 620 Z" fill="url(#duneNear)" />

      {/* dune ridge lines */}
      <path d="M-100 400 C 220 320 430 380 640 392" stroke="#f4ddb2" strokeWidth="3" opacity="0.5" fill="none" />
      <path d="M-100 540 C 180 486 520 556 780 522" stroke="#5e3f27" strokeWidth="3" opacity="0.4" fill="none" />

      {/* palms */}
      <g transform="translate(120, 430) scale(1.25)">
        <path d="M30 140 C 36 96 42 70 52 40" stroke="#26301F" strokeWidth="8" fill="none" strokeLinecap="round" />
        {/* trunk bands */}
        <path d="M32 118 L46 106" stroke="#3d5432" strokeWidth="4" strokeLinecap="round" />
        <path d="M38 88 L52 78" stroke="#3d5432" strokeWidth="4" strokeLinecap="round" />
        <path d="M44 62 L58 54" stroke="#3d5432" strokeWidth="4" strokeLinecap="round" />
        <g transform="translate(52, 38)" stroke="#26301F" strokeWidth="6" strokeLinecap="round" fill="none">
          <path d="M0 0 C -30 -22 -62 -20 -84 -6" />
          <path d="M0 0 C -14 -32 -44 -40 -70 -30" />
          <path d="M0 0 C 26 -24 58 -24 82 -8" />
          <path d="M0 0 C 18 -30 44 -36 68 -28" />
          <path d="M0 0 C -4 -30 -24 -44 -44 -38" />
        </g>
        <g fill="#4a3626">
          <circle cx="34" cy="52" r="5" /><circle cx="56" cy="50" r="5" />
        </g>
      </g>
      <g transform="translate(1010, 418) scale(1.1)">
        <path d="M30 150 C 24 100 34 72 46 38" stroke="#26301F" strokeWidth="8" fill="none" strokeLinecap="round" />
        <path d="M28 126 L42 112" stroke="#3d5432" strokeWidth="4" strokeLinecap="round" />
        <path d="M32 92 L46 80" stroke="#3d5432" strokeWidth="4" strokeLinecap="round" />
        <g transform="translate(46, 36)" stroke="#26301F" strokeWidth="6" strokeLinecap="round" fill="none">
          <path d="M0 0 C -30 -22 -60 -20 -82 -4" />
          <path d="M0 0 C -14 -32 -42 -40 -68 -30" />
          <path d="M0 0 C 24 -24 56 -24 80 -6" />
          <path d="M0 0 C 16 -30 44 -34 66 -26" />
        </g>
        <g fill="#4a3626"><circle cx="40" cy="50" r="5" /><circle cx="58" cy="46" r="5" /></g>
      </g>
    </svg>
  );
}

/** Small palm icon for decorative sections */
export function PalmMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={cn("w-8 h-8", className)} aria-hidden="true">
      <path d="M32 56 C 30 38 30 28 32 20" stroke="currentColor" strokeWidth="4" strokeLinecap="round" fill="none" />
      <g stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" fill="none">
        <path d="M32 20 C 20 10 10 14 6 22" />
        <path d="M32 20 C 26 6 16 6 10 8" />
        <path d="M32 20 C 44 10 54 14 58 22" />
        <path d="M32 20 C 38 6 48 6 54 8" />
      </g>
    </svg>
  );
}

/** Open book doodle */
export function BookMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 48" fill="none" className={cn("w-8 h-8", className)} aria-hidden="true">
      <path d="M4 10 C 16 6 26 7 32 12 C 38 7 48 6 60 10 L60 36 C 48 32 38 33 32 38 C 26 33 16 32 4 36 Z"
        stroke="currentColor" strokeWidth="3" strokeLinejoin="round" fill="none" />
      <path d="M32 12 L32 38" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <path d="M11 15 C 18 13 24 13 29 15.5 M11 22 C 18 20 24 20 29 22.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
      <path d="M35 15.5 C 40 13 46 13 53 15 M35 22.5 C 40 20 46 20 53 22" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
}
