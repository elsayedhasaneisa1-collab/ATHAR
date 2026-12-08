import Link from "next/link";
import type { Metadata } from "next";
import { DesertScene } from "@/components/desert-scene";

export const metadata: Metadata = {
  title: "لا يوجد اتصال",
  description: "أنت غير متصل — جزء من الأثر متاح دون اتصال.",
  robots: { index: false, follow: false },
};

export default function OfflinePage() {
  return (
    <div className="relative grid min-h-[70vh] place-items-center overflow-hidden bg-[#241c12]">
      <div className="absolute inset-0 opacity-60"><DesertScene /></div>
      <div className="absolute inset-0 bg-gradient-to-t from-[#1c160e]/80 via-transparent to-transparent" />
      <div className="relative mx-auto max-w-2xl px-6 py-24 text-center">
        <p className="font-en-title text-xs tracking-[0.4em] text-[#d6a84f]">ATHAR — أَثَر</p>
        <h1 className="mt-4 font-display font-extrabold text-3xl sm:text-4xl text-[#f6ebdd]">أنت في صحراء بلا اتصال</h1>
        <p className="mt-4 text-base leading-8 text-[#c4b091]">لا يوجد اتصال حالياً، لكن صفحتك محفوظة على جهازك. أعد الاتصال لمتابعة حفظ الأثر.</p>
        <Link href="/" className="pressable mt-8 inline-flex items-center gap-2 rounded-2xl border-2 border-[#d6a84f] bg-gradient-to-b from-[#e2bb6d] to-[#d6a84f] px-7 py-3 font-sub font-bold text-[#2c2416]">العودة للوطن</Link>
      </div>
    </div>
  );
}
