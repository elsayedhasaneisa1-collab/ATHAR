import type { ReactNode } from "react";

/** Sets theme class before first paint (no flash). */
export function ThemeScript() {
  const code = `
    try {
      var t = localStorage.getItem('athar-theme');
      if (t === 'dark') document.documentElement.classList.add('dark');
      else if (t !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        document.documentElement.classList.add('dark');
      }
    } catch (e) {}
  `;
  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}

/** FOUC-safe dark background on html for users with dark pref */
export function DarkBase(): ReactNode {
  return null;
}
