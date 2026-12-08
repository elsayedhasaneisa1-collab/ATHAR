"use client";

import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { RotateCcw, Volume2, Vibrate, Moon, SunMedium, BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "athar-tasbeeh-v1";

const DZIKRS = [
  { id: "subhan", label: "سُبْحَانَ الله", count: 33, sound: "SubhanAllah" },
  { id: "alhamdulillah", label: "الْحَمْدُ لِله", count: 33, sound: "Alhamdulillah" },
  { id: "allahu", label: "اللهُ أَكْبَر", count: 33, sound: "AllahuAkbar" },
  { id: "hasbi", label: "حَسْبِي الله", count: 5, sound: "HasbiAllah" },
  { id: "other", label: "ذكر آخر", count: 33, sound: "" },
];

interface State {
  count: number;
  goal: number;
  dzikrId: string;
  sound: boolean;
  vibration: boolean;
  sessions: Array<{ dzikr: string; count: number; date: string; durationSec: number }>;
}

function load(): State {
  if (typeof window === "undefined") return { count: 0, goal: 33, dzikrId: "subhan", sound: false, vibration: false, sessions: [] };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as State;
  } catch {}
  return { count: 0, goal: 33, dzikrId: "subhan", sound: false, vibration: false, sessions: [] };
}

export function Tasbeeh() {
  const [state, setState] = useState<State>(load);
  const [lastTs, setLastTs] = useState<number | null>(null);
  const sessionStart = useRef<number>(0);
  const [dark, setDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const loaded = load();
    setState(loaded);
    setDark(document.documentElement.classList.contains("dark"));
    setMounted(true);
  }, []);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
  }, [state]);

  useEffect(() => {
    if (!mounted) return;
    sessionStart.current = Date.now();
  }, [mounted, state.dzikrId]);

  // record session when target reached
  useEffect(() => {
    if (!mounted) return;
    if (state.count >= state.goal && state.count > 0 && lastTs !== state.count) {
      setLastTs(state.count);
      const duration = Math.round((Date.now() - sessionStart.current) / 1000);
      setState((s) => ({
        ...s,
        sessions: [{ dzikr: s.dzikrId, count: s.count, date: new Date().toISOString(), durationSec: duration }, ...s.sessions].slice(0, 20),
      }));
    }
  }, [state.count, state.goal, mounted, lastTs]);

  const hit = useCallback(() => {
    setState((s) => ({ ...s, count: s.count + 1 }));
    if (state.sound && typeof window !== "undefined") {
      try {
        const ctx = new AudioContext();
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.frequency.value = 660;
        o.type = "sine";
        g.gain.setValueAtTime(0.08, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.25);
        o.connect(g).connect(ctx.destination);
        o.start(); o.stop(ctx.currentTime + 0.25);
        setTimeout(() => ctx.close(), 400);
      } catch {}
    }
    if (state.vibration && typeof navigator !== "undefined" && navigator.vibrate) {
      try { navigator.vibrate(20); } catch {}
    }
  }, [state.sound, state.vibration]);

  const reset = () => setState((s) => ({ ...s, count: 0 }));

  const progress = useMemo(() => Math.min(100, Math.round((state.count / state.goal) * 100)), [state.count, state.goal]);
  const currentDzikr = DZIKRS.find((d) => d.id === state.dzikrId) ?? DZIKRS[0];

  const toggleDark = () => {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    try { localStorage.setItem("athar-theme", next ? "dark" : "light"); } catch {}
    setDark(next);
  };

  if (!mounted) return <div className="min-h-[50vh]" />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-[#3a2c1c] dark:text-[#f6ebdd]">السبحة</h1>
          <p className="mt-1 text-sm text-[#6b4b2e] dark:text-[#c4b091]">عداد أذكار مريح — يُحفظ تلقائيًا، ويعمل دون اتصال.</p>
        </div>
        <button type="button" onClick={toggleDark} aria-label={dark ? "الوضع النهاري" : "الوضع الليلي"}
          className="pressable inline-flex h-11 w-11 items-center justify-center rounded-xl border-2 border-[#d9c3a0] text-[#765238] dark:border-[#3a3128] dark:text-[#e0c38d]">
          {dark ? <SunMedium className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="story-card p-6">
          <label className="block">
            <span className="mb-2 block text-xs font-sub font-bold text-[#4a3626]">اسم الذكر</span>
            <select value={state.dzikrId} onChange={(e) => setState((s) => ({ ...s, dzikrId: e.target.value, count: 0, goal: DZIKRS.find((d) => d.id === e.target.value)?.count ?? 33 }))} className="u-input">
              {DZIKRS.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}
            </select>
          </label>
          <label className="mt-3 block">
            <span className="mb-2 block text-xs font-sub font-bold text-[#4a3626]">الهدف: {state.goal}</span>
            <input type="range" min={1} max={200} value={state.goal} onChange={(e) => setState((s) => ({ ...s, goal: Math.max(1, parseInt(e.target.value) || 1) }))} className="w-full accent-[#d6a84f]" />
          </label>
          <div className="mt-4 flex items-center gap-4 text-sm">
            <label className="flex items-center gap-2 font-sub font-bold text-[#4a3626]">
              <input type="checkbox" checked={state.sound} onChange={(e) => setState((s) => ({ ...s, sound: e.target.checked }))} className="h-4 w-4 accent-[#d6a84f]" /> صوت
            </label>
            <label className="flex items-center gap-2 font-sub font-bold text-[#4a3626]">
              <input type="checkbox" checked={state.vibration} onChange={(e) => setState((s) => ({ ...s, vibration: e.target.checked }))} className="h-4 w-4 accent-[#d6a84f]" /> اهتزاز
            </label>
          </div>
        </div>

        <div className="story-card flex flex-col items-center justify-center p-6">
          <div className="relative">
            <svg viewBox="0 0 200 200" className="h-40 w-40 -rotate-90" aria-hidden="true">
              <circle cx="100" cy="100" r="86" fill="none" stroke="#e8d3ae" strokeWidth="14" />
              <circle cx="100" cy="100" r="86" fill="none" stroke="#d6a84f" strokeWidth="14"
                strokeLinecap="round" strokeDasharray={`${2 * Math.PI * 86}`} strokeDashoffset={`${2 * Math.PI * 86 * (1 - progress / 100)}`}
                style={{ transition: "stroke-dashoffset 0.4s ease" }} />
            </svg>
            <button type="button" onClick={hit} aria-label="زِن ذكرى"
              className="absolute inset-0 m-auto h-32 w-32 rounded-full border-4 border-[#8a6a34] bg-gradient-to-b from-[#fdf6ea] to-[#eddcbc] font-num text-4xl font-extrabold text-[#765238] shadow-[inset_0_-4px_12px_rgba(118,82,56,0.25)] transition-transform active:scale-95">
              {state.count}
            </button>
          </div>
          <p className="mt-2 font-sub font-bold text-lg text-[#3a2c1c] dark:text-[#f6ebdd]">{currentDzikr.label}</p>
          <p className="text-xs text-[#8a6a4a]">{progress}% من الهدف ({state.goal})</p>
          <div className="mt-4 flex items-center gap-2 text-xs">
            <button type="button" onClick={reset} className="pressable inline-flex items-center gap-1.5 rounded-lg border border-[#d9c3a0] px-3 py-1.5 font-sub font-bold text-[#765238] hover:border-[#765238]">
              <RotateCcw className="h-3.5 w-3.5" /> إعادة
            </button>
            <span className="inline-flex items-center gap-1 rounded-lg bg-[#354436]/10 px-3 py-1.5 font-sub font-bold text-[#354436]"><BookOpen className="h-3.5 w-3.5" /> أذكار مكتوبة</span>
          </div>
        </div>
      </div>

      <div className="story-card p-6">
        <h2 className="font-sub font-bold text-[#3a2c1c] dark:text-[#f6ebdd]">سجل الجلسات</h2>
        {state.sessions.length === 0 ? (
          <p className="mt-2 text-sm text-[#8a6a4a]">لا توجد جلسات سابقة — حقق هدفك لتسجيل جلسة.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {state.sessions.slice(0, 5).map((s, i) => (
              <li key={i} className="flex items-center justify-between rounded-xl bg-[#fdf6ea] px-4 py-3 text-sm text-[#4a3626] border border-[#e3d2b8]">
                <span className="font-sub font-bold">{DZIKRS.find((d) => d.id === s.dzikr)?.label ?? s.dzikr} × {s.count}</span>
                <span className="text-[11px] text-[#8a6a4a]">{new Date(s.date).toLocaleDateString("ar-SA")} · {s.durationSec} ثانية</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <p className="text-center text-xs text-[#8a6a4a]">لا تُعرض هنا أي وعود دينية غير مثبتة — الأذكار عملٌ محبَّب، والله أعلم.</p>
    </div>
  );
}
