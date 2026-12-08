"use client";

import { useEffect, useRef, useState } from "react";
import { AthenaMark } from "@/components/logo";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { BookOpen, Feather, HeartHandshake, ShieldCheck, Sparkles, Wind } from "lucide-react";

const INTRO_KEY = "athar-intro-seen";
const TOTAL_DURATION = 7.2;

interface ParallaxSceneProps { onDone: () => void }

/** Cinematic entrance: dunes, palms, sun, sand particles, logo draw. */
function HeroEntrance({ onDone }: ParallaxSceneProps) {
  const reduce = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => { // auto-dismiss after the full sequence
    const t = window.setTimeout(onDone, 7600);
    return () => window.clearTimeout(t);
  }, [onDone]);

  // Sand particles
  useEffect(() => {
    if (reduce) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let w = 0, h = 0;
    const particles: Array<{ x: number; y: number; r: number; vx: number; vy: number; o: number }> = [];
    const resize = () => {
      w = canvas.width = canvas.offsetWidth;
      h = canvas.height = canvas.offsetHeight;
    };
    resize();
    const onResize = () => resize();
    window.addEventListener("resize", onResize);
    for (let i = 0; i < 34; i++) {
      particles.push({
        x: Math.random() * (w || 800),
        y: Math.random() * h,
        r: 1 + Math.random() * 2.4,
        vx: 0.25 + Math.random() * 0.7,
        vy: -0.12 - Math.random() * 0.3,
        o: 0.25 + Math.random() * 0.5,
      });
    }
    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of particles) {
        p.x += p.vx; p.y += p.vy;
        if (p.x > w + 10) p.x = -10;
        if (p.y < -10) p.y = h + 10;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(243, 222, 175, ${p.o})`;
        ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", onResize); };
  }, [reduce]);

  const enter = () => {
    try { localStorage.setItem(INTRO_KEY, "1"); } catch {}
    onDone();
  };

  const skip = () => enter();

  return (
    <section className="fixed inset-0 z-50 overflow-hidden bg-[#f7e4bd]" aria-label="شاشة الدخول">
      {/* sky */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-b from-[#f9ecce] via-[#f2d6a0] to-[#dca664]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.4 }}
      />
      {/* sun */}
      <motion.div
        className="absolute left-1/2 -translate-x-1/2 top-[26%]"
        initial={{ opacity: 0, scale: 0.85, y: 40 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ delay: 0.9, duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <motion.div
          className="h-56 w-56 sm:h-72 sm:w-72 rounded-full bg-gradient-to-b from-[#fde7b8] to-[#d6a84f] border-4 border-[#765238] shadow-[0_0_120px_50px_rgba(246,222,158,0.65)]"
          animate={reduce ? undefined : { scale: [1, 1.05, 1] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        />
      </motion.div>

      {/* layered dunes */}
      <div className="absolute inset-x-0 bottom-0 h-[52%]" aria-hidden="true">
        <motion.svg viewBox="0 0 1200 620" preserveAspectRatio="xMidYMax slice" className="absolute bottom-0 h-full w-full"
          initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1, duration: 1.8 }}>
          <path d="M-100 400 C 220 320 430 380 640 392 C 850 402 1060 342 1300 392 L1300 620 L-100 620 Z" fill="#e3b378" />
        </motion.svg>
        <motion.svg viewBox="0 0 1200 620" preserveAspectRatio="xMidYMax slice" className="absolute bottom-0 h-full w-full"
          initial={{ opacity: 0, y: 80 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.5, duration: 1.8 }}>
          <path d="M-100 470 C 160 410 420 470 700 452 C 940 438 1120 486 1300 446 L1300 620 L-100 620 Z" fill="#c78f5a" />
        </motion.svg>
        <motion.svg viewBox="0 0 1200 620" preserveAspectRatio="xMidYMax slice" className="absolute bottom-0 h-full w-full"
          initial={{ opacity: 0, y: 100 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.9, duration: 1.8 }}>
          <path d="M-100 540 C 180 486 520 556 780 522 C 1000 498 1180 548 1300 522 L1300 620 L-100 620 Z" fill="#7a5236" />
        </motion.svg>
      </div>

      {/* palms */}
      <motion.div className="absolute bottom-[8%] right-[4%] sm:right-[8%]"
        initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 2.2, duration: 1.6, ease: [0.22, 1, 0.36, 1] }}>
        <PalmSvg className="h-40 w-40 sm:h-56 sm:w-56 text-[#26301F]" />
      </motion.div>
      <motion.div className="absolute bottom-[10%] left-[3%] sm:left-[7%]"
        initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 2.4, duration: 1.6, ease: [0.22, 1, 0.36, 1] }}>
        <PalmSvg className="h-36 w-36 sm:h-52 sm:w-52 text-[#26301F]" flip />
      </motion.div>

      {/* sand particles */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full pointer-events-none" aria-hidden="true" />

      {/* logo + wordmark */}
      <motion.div
        className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-[58%] flex flex-col items-center"
        initial={{ opacity: 0, y: 40, scale: 0.92 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 2.6, duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <AthenaMark className="h-20 w-24 sm:h-28 sm:w-32" />
        <motion.h1
          className="mt-5 font-en-title tracking-[0.34em] text-[#765238] text-3xl sm:text-5xl font-bold"
          initial={{ opacity: 0, letterSpacing: "0.6em" }}
          animate={{ opacity: 1, letterSpacing: "0.34em" }}
          transition={{ delay: 3.2, duration: 1.4 }}
        >
          ATHAR
        </motion.h1>
        <motion.p
          className="mt-1 font-display text-gold text-3xl sm:text-4xl font-extrabold"
          style={{ color: "#D6A84F" }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 3.9, duration: 1.1 }}
        >
          أَثَر
        </motion.p>
        <motion.p
          className="mt-5 max-w-md text-center text-base sm:text-lg font-sub font-bold text-[#4a3626] leading-relaxed"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 4.3, duration: 1.2 }}
        >
          بعض الحكايات تستحق أن تبقى
        </motion.p>
      </motion.div>

      {/* CTA */}
      <motion.div
        className="absolute bottom-[8%] left-1/2 -translate-x-1/2 z-10 flex flex-col sm:flex-row items-center gap-3"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 4.9, duration: 1.1 }}
      >
        <Link href="/register" onClick={skip}
          className="pressable inline-flex items-center gap-2 rounded-2xl border-2 border-[#8a6a34] bg-gradient-to-b from-[#e2bb6d] to-[#d6a84f] px-8 py-3.5 font-sub font-bold text-[#2c2416] text-lg shadow-[0_14px_34px_-10px_rgba(150,105,40,0.65)]">
          ابدأ في حفظ الأثر
        </Link>
        <Link href="/explore" onClick={skip}
          className="pressable inline-flex items-center gap-2 rounded-2xl border-2 border-[#765238]/40 bg-[#fdf6ea]/70 px-8 py-3.5 font-sub font-bold text-[#765238] text-lg backdrop-blur">
          استكشف الذكريات
        </Link>
      </motion.div>

      {/* skip */}
      <button
        type="button"
        onClick={skip}
        className="absolute top-6 left-6 z-10 rounded-xl border border-[#765238]/30 bg-[#fdf6ea]/70 px-4 py-2 text-xs font-sub font-bold text-[#765238] backdrop-blur transition-colors hover:bg-[#fdf6ea]"
      >
        تخطي المقدمة
      </button>
    </section>
  );
}

function PalmSvg({ className, flip = false }: { className?: string; flip?: boolean }) {
  return (
    <svg viewBox="0 0 128 160" fill="none" className={className} style={flip ? { transform: "scaleX(-1)" } : undefined} aria-hidden="true">
      <path d="M64 152 C 60 100 60 70 66 34" stroke="currentColor" strokeWidth="9" strokeLinecap="round" fill="none" />
      <path d="M63 120 L 76 104" stroke="#3d5432" strokeWidth="6" strokeLinecap="round" />
      <path d="M64 88 L 78 74" stroke="#3d5432" strokeWidth="6" strokeLinecap="round" />
      <path d="M65 58 L 79 46" stroke="#3d5432" strokeWidth="6" strokeLinecap="round" />
      <g transform="translate(66, 32)" stroke="currentColor" strokeWidth="6.5" strokeLinecap="round" fill="none">
        <path d="M0 0 C -32 -26 -66 -22 -88 -6" />
        <path d="M0 0 C -16 -34 -46 -42 -74 -32" />
        <path d="M0 0 C 30 -26 64 -22 86 -8" />
        <path d="M0 0 C 18 -32 46 -40 70 -30" />
        <path d="M0 0 C -6 -32 -28 -46 -52 -40" />
      </g>
      <g fill="#4a3626">
        <circle cx="50" cy="46" r="6" />
        <circle cx="80" cy="46" r="6" />
      </g>
    </svg>
  );
}

/** Landing entrance orchestrator — renders children always; overlays cinematic intro once */
export function LandingEntrance({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<"unknown" | "show" | "done">("unknown");

  useEffect(() => {
    let seen = false;
    try { seen = localStorage.getItem(INTRO_KEY) === "1"; } catch {}
    setState(seen ? "done" : "show");
  }, []);

  return (
    <>
      {state === "show" ? <HeroEntrance onDone={() => setState("done")} /> : null}
      {children}
    </>
  );
}

export { TOTAL_DURATION };

// ── Landing sections (pure) ─────────────────────────────────────────────────
import { DesertScene } from "@/components/desert-scene";

export function LandingBody() {
  const features = [
    { icon: BookOpen, title: "صفحات تذكارية راقية", text: "سيرة إنسانية، صورة، حكاية — بتصميم بصري متناسق مع الهوية." },
    { icon: Feather, title: "ذكريات مكتوبة", text: "مذكرات ومواقف تُحفظ بمحبة، لا بصور وملفات فقط." },
    { icon: HeartHandshake, title: "شجرة عائلية", text: "اجمع أجيالكم في شجرة واحدة، تعيد الربط بين الأسلاف والأحفاد." },
    { icon: ShieldCheck, title: "خصوصية كاملة", text: "لا تُعرض بيانات أحد إلا بإذنه، وحدود الباقات تُطبَّق على الخادم دائمًا." },
  ];

  return (
    <div className="relative">
      {/* hero strip (shows after entrance) */}
      <section className="relative overflow-hidden border-b border-[#e3d2b8] bg-[#F6EBDD] dark:border-[#3a3128] dark:bg-[#1e1a13]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <motion.p
              className="inline-flex items-center gap-2 rounded-full border border-[#d6a84f]/60 bg-[#f3e6d0] px-4 py-1.5 text-xs font-sub font-bold text-[#765238]"
              initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }}
            >
              <Sparkles className="w-4 h-4 text-[#d6a84f]" />
              المنصة العربية لحفظ الأثر الإنساني
            </motion.p>
            <motion.h1
              className="mt-6 font-display font-extrabold text-[#3a2c1c] dark:text-[#f6ebdd] text-4xl sm:text-6xl leading-[1.15]"
              initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.9, delay: 0.15 }}
            >
              بعض الحكايات
              <br />
              <span className="gold-shimmer">تستحق أن تبقى</span>
            </motion.h1>
            <motion.p
              className="mt-6 max-w-xl text-lg leading-8 text-[#6b4b2e] dark:text-[#c4b091]"
              initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.9, delay: 0.3 }}
            >
              مساحة تحفظ سيرة من نحب، وتجمع الذكريات التي لا تنتهي.
              <br />
              <span className="text-[#765238] dark:text-[#e0c38d] font-bold">ATHAR — أَثَر · لأن بعض الآثار لا تغيب.</span>
            </motion.p>
            <motion.div
              className="mt-8 flex flex-wrap gap-3"
              initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.9, delay: 0.45 }}
            >
              <Link href="/register" className="pressable inline-flex items-center gap-2 rounded-2xl border-2 border-[#8a6a34] bg-gradient-to-b from-[#e2bb6d] to-[#d6a84f] px-7 py-3.5 font-sub font-bold text-[#2c2416] shadow-[0_12px_30px_-10px_rgba(150,105,40,0.6)]">
                ابدأ في حفظ الأثر
              </Link>
              <Link href="/explore" className="pressable inline-flex items-center gap-2 rounded-2xl border-2 border-[#c8a477] bg-[#fdf6ea] px-7 py-3.5 font-sub font-bold text-[#765238] hover:border-[#765238] transition-all">
                استكشف الذكريات
              </Link>
            </motion.div>
          </div>
          <motion.div
            className="lg:col-span-5"
            initial={{ opacity: 0, scale: 0.94, y: 30 }} whileInView={{ opacity: 1, scale: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 1.1, delay: 0.25 }}
          >
            <div className="relative overflow-hidden rounded-3xl border-2 border-[#c8a477] shadow-[0_30px_80px_-30px_rgba(72,48,24,0.55)]">
              <div className="aspect-[4/5] relative">
                <DesertScene className="absolute inset-0" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#2c2416]/55 via-transparent to-transparent" />
                <div className="absolute bottom-0 inset-x-0 p-6 text-center">
                  <p className="font-en-title text-[#f3e6d0] text-xs tracking-[0.35em]">ATHAR</p>
                  <p className="mt-1 font-display text-2xl font-extrabold text-[#f8ecd8] drop-shadow">أَثَر</p>
                  <p className="mt-1 text-xs text-[#f6e9cf]/90 font-sub">لأن بعض الآثار لا تغيب</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* features */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {features.map((f, i) => (
            <motion.article
              key={f.title}
              className="story-card p-6"
              initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, delay: i * 0.08 }}
            >
              <span className="inline-flex w-12 h-12 items-center justify-center rounded-2xl border-2 border-[#d6a84f]/60 bg-[#f3e2c6] text-[#765238]">
                <f.icon className="w-6 h-6" />
              </span>
              <h2 className="mt-4 font-sub font-bold text-lg text-[#3a2c1c]">{f.title}</h2>
              <p className="mt-2 text-sm leading-7 text-[#6b4b2e]">{f.text}</p>
            </motion.article>
          ))}
        </div>
      </section>

      {/* CTA band */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-16">
        <div className="relative overflow-hidden rounded-3xl border-2 border-[#8a6a34] bg-gradient-to-b from-[#3a2c1c] to-[#241c12] px-8 py-14 text-center text-[#f6ebdd] shadow-[0_30px_80px_-30px_rgba(40,28,16,0.8)]">
          <Wind className="absolute -top-6 -left-6 w-40 h-40 text-[#d6a84f]/10" />
          <div className="relative">
            <p className="font-en-title tracking-[0.3em] text-[#d6a84f] text-sm">ATHAR — أَثَر</p>
            <h2 className="mt-3 font-display font-extrabold text-3xl sm:text-4xl">ابدأ في حفظ الأثر اليوم</h2>
            <p className="mt-3 text-[#c4b091] max-w-xl mx-auto leading-8">صفحة تذكارية أولى مجانية. عائلتك تحت حمايتك، والبشارة باقية.</p>
            <Link href="/register" className="pressable mt-7 inline-flex items-center gap-2 rounded-2xl border-2 border-[#8a6a34] bg-gradient-to-b from-[#e2bb6d] to-[#d6a84f] px-8 py-3.5 font-sub font-bold text-[#2c2416]">
              إنشاء صفحة تذكارية
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
