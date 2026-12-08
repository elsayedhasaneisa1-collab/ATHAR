"use client";

import { useEffect, useState } from "react";

interface Ayah { number: number; text: string }
interface Surah { number: number; name: string; englishName: string; englishNameTranslation: string; revelationType: string; ayahs: Ayah[] }

const STORAGE = "athar-quran-last";

export function SurahReader({ surah }: { surah: Surah }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    try {
      const last = JSON.parse(localStorage.getItem(STORAGE) ?? "null");
      if (last?.number === surah.number && typeof last.ayah === "number") {
        setActive(Math.max(0, Math.min(surah.ayahs.length - 1, last.ayah - 1)));
      }
    } catch {}
  }, [surah]);

  useEffect(() => {
    try { localStorage.setItem(STORAGE, JSON.stringify({ number: surah.number, ayah: active + 1 })); } catch {}
  }, [active, surah.number]);

  return (
    <div className="mt-8 space-y-4">
      {surah.ayahs.map((a, idx) => {
        const isActive = idx === active;
        return (
          <div key={a.number}
            onClick={() => setActive(idx)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") setActive(idx); }}
            aria-pressed={isActive}
            className={`cursor-pointer rounded-2xl border-2 p-5 transition-all ${isActive ? "border-[#8a6a34] bg-gradient-to-b from-[#fdf6ea] to-[#f3e2c6] shadow-[0_12px_30px_-14px_rgba(150,105,40,0.5)]" : "border-[#e3d2b8] bg-[#fdf6ea]/70 hover:border-[#c8a477]"}`}>
            <div className="flex items-start gap-3">
              <span className={`shrink-0 inline-flex h-8 w-8 items-center justify-center rounded-full font-num text-sm font-bold ${isActive ? "bg-[#d6a84f] text-[#2c2416]" : "border border-[#d9c3a0] text-[#765238]"}`}>{a.number}</span>
              <p className="flex-1 font-display text-lg leading-10 text-[#2c2316] dark:text-[#f6ebdd]" dir="rtl">{a.text}</p>
            </div>
          </div>
        );
      })}
      <p className="text-center text-xs text-[#8a6a4a]">تم حفظ آخر موضع قراءة على هذا الجهاز — بدون أي تتبع.</p>
    </div>
  );
}
