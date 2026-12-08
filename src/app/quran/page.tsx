import type { Metadata } from "next";
import Link from "next/link";
import { BookMarked, Search } from "lucide-react";
import { readFileSync } from "node:fs";
import { join } from "node:path";

export const metadata: Metadata = {
  title: "القرآن الكريم",
  description: "اقرأ القرآن الكريم آيةً بآية — سور كثيرة متاحة للتصفح والقراءة الآن.",
  alternates: { canonical: "/quran" },
  openGraph: { title: "القرآن الكريم", description: "اقرأ القرآن آيةً بآية بحبّ.", url: "/quran", type: "website" },
};

interface SurahMeta { number: number; name: string; englishName: string; englishNameTranslation: string; numberOfAyahs: number; revelationType: string }

function loadSurahMeta(): SurahMeta[] {
  try {
    return JSON.parse(readFileSync(join(process.cwd(), "public", "data", "surahs.json"), "utf-8"));
  } catch { return []; }
}

function loadSurahNumbers(): Set<number> {
  try {
    const text = JSON.parse(readFileSync(join(process.cwd(), "public", "data", "surahs-text.json"), "utf-8")) as Array<{ number: number }>;
    return new Set(text.map((s) => s.number));
  } catch { return new Set(); }
}

export const dynamic = "force-dynamic";

export default async function QuranPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const query = (q ?? "").trim();
  const meta = loadSurahMeta();
  const withText = loadSurahNumbers();
  const filtered = query
    ? meta.filter((s) => s.name.includes(query) || s.englishName.toLowerCase().includes(query.toLowerCase())).slice(0, 60)
    : meta;

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12">
      <header className="text-center">
        <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-[#d6a84f]/60 bg-gradient-to-b from-[#fdf6ea] to-[#f3e2c6] text-[#765238]">
          <BookMarked className="h-7 w-7" />
        </span>
        <h1 className="mt-4 font-display font-extrabold text-4xl sm:text-5xl text-[#3a2c1c] dark:text-[#f6ebdd]">القرآن الكريم</h1>
        <p className="mt-3 max-w-xl mx-auto text-base leading-8 text-[#6b4b2e] dark:text-[#c4b091]">
          اقرأ السور آيةً بآية — النصوص مجمعة من مصدر عام، وتُعرض السور القصيرة والقصيرة للقراءة الآن، والباقي يُعرض ببياناته.
        </p>
        <form role="search" className="mt-6 mx-auto max-w-md">
          <div className="flex items-center gap-2 rounded-2xl border-2 border-[#d9c3a0] bg-[#fdf6ea] p-2">
            <Search className="mr-2 h-5 w-5 text-[#a68a68]" />
            <input name="q" defaultValue={query} placeholder="ابحث عن سورة…" className="flex-1 bg-transparent px-1 py-2 text-sm outline-none" aria-label="بحث عن سورة" />
            <button type="submit" className="pressable rounded-xl bg-gradient-to-b from-[#e2bb6d] to-[#d6a84f] border-2 border-[#8a6a34] px-4 py-2 text-xs font-sub font-bold text-[#2c2416]">بحث</button>
          </div>
        </form>
        <p className="mt-3 text-xs text-[#8a6a4a]">سور متاحة للقراءة حاليًا: {withText.size}</p>
      </header>

      <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((s) => {
          const hasText = withText.has(s.number);
          return (
            <Link key={s.number} href={`/quran/${s.number}`}
              className="story-card p-5 flex items-center gap-4 transition-all hover:-translate-y-1 hover:shadow-[0_20px_44px_-16px_rgba(72,48,24,0.5)]">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-[#d6a84f]/60 bg-gradient-to-b from-[#fdf6ea] to-[#f3e2c6] font-num text-lg font-extrabold text-[#765238]">{s.number}</span>
              <div className="min-w-0 flex-1">
                <h2 className="truncate font-sub font-bold text-[#3a2c1c] dark:text-[#f6ebdd]">{s.name}</h2>
                <p className="text-xs text-[#8a6a4a]">{s.englishName} — {s.numberOfAyahs} آية · {s.revelationType === "Meccan" ? "مكية" : "مدنية"}</p>
              </div>
              {hasText && <span className="rounded-full bg-[#354436]/10 px-2.5 py-1 text-[10px] font-sub font-bold text-[#354436]">قراءة</span>}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
