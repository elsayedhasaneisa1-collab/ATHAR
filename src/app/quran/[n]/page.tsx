import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ChevronRight, BookMarked } from "lucide-react";
import { SurahReader } from "@/components/surah-reader";

export const metadata: Metadata = { title: "سورة", robots: { index: false, follow: false } };

interface Ayah { number: number; text: string }
interface Surah { number: number; name: string; englishName: string; englishNameTranslation: string; revelationType: string; ayahs: Ayah[] }

function loadTexts(): Surah[] {
  try { return JSON.parse(readFileSync(join(process.cwd(), "public", "data", "surahs-text.json"), "utf-8")); }
  catch { return []; }
}

function loadMeta(): { number: number; name: string; englishName: string; englishNameTranslation: string; numberOfAyahs: number; revelationType: string }[] {
  try { return JSON.parse(readFileSync(join(process.cwd(), "public", "data", "surahs.json"), "utf-8")); }
  catch { return []; }
}

export const dynamic = "force-dynamic";

export default async function SurahPage({ params }: { params: Promise<{ n: string }> }) {
  const { n } = await params;
  const num = parseInt(n, 10);
  if (!Number.isInteger(num) || num < 1 || num > 114) notFound();

  const meta = loadMeta().find((s) => s.number === num);
  const text = loadTexts().find((s) => s.number === num);
  const name = text?.name ?? meta?.name ?? `سورة ${num}`;

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-12">
      <Link href="/quran" className="inline-flex items-center gap-1.5 text-sm font-sub font-bold text-[#765238] hover:underline underline-offset-4">
        <ChevronRight className="h-4 w-4" /> عودة إلى السور
      </Link>
      <header className="mt-5 rounded-3xl border-2 border-[#d9c3a0] bg-gradient-to-b from-[#fdf6ea] to-[#f3e2c6] p-6 text-center">
        <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-[#d6a84f]/60 bg-[#fdf6ea] text-[#765238]">
          <BookMarked className="h-7 w-7" />
        </span>
        <h1 className="mt-3 font-display font-extrabold text-3xl text-[#3a2c1c] dark:text-[#f6ebdd]">{name}</h1>
        <p className="mt-1 text-xs text-[#8a6a4a]">{meta?.englishName} — {meta?.englishNameTranslation} · {meta?.numberOfAyahs} آية</p>
      </header>

      {text ? (
        <SurahReader surah={text} />
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed border-[#d9c3a0] bg-[#fdf6ea] p-8 text-center">
          <p className="font-sub font-bold text-[#3a2c1c]">النص متاح حاليًا للسور المختارة</p>
          <p className="mt-2 text-sm text-[#6b4b2e]">{meta?.englishName} تظهر بياناتها هنا — النص الكامل للسور يتم إضافتها تباعًا.</p>
        </div>
      )}
    </div>
  );
}
