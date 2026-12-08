import Link from "next/link";
import type { Metadata } from "next";
import { DesertScene } from "@/components/desert-scene";

export const metadata: Metadata = {
  title: "الصفحة غير موجودة",
  description: "Lost in the Dunes — الصفحة التي تبحث عنها غير موجودة.",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <div className="relative grid min-h-[70vh] place-items-center overflow-hidden bg-[#f6ebdd] dark:bg-[#1e1a13]">
      <div className="absolute inset-0"><DesertScene /></div>
      <div className="relative mx-auto max-w-2xl px-6 py-24 text-center">
        <p className="font-num text-8xl sm:text-9xl font-extrabold text-[#4c3323]/80 drop-shadow-sm">404</p>
        <h1 className="mt-4 font-display font-extrabold text-2xl sm:text-3xl text-[#2c2316]">Lost in the Dunes</h1>
        <p className="mt-4 text-base leading-8 text-[#4a3626]">يبدو أنك ابتعدت عن الطريق. الصفحة التي تبحث عنها غير موجودة.</p>
        <Link href="/" className="pressable mt-8 inline-flex items-center gap-2 rounded-2xl border-2 border-[#8a6a34] bg-gradient-to-b from-[#e2bb6d] to-[#d6a84f] px-7 py-3 font-sub font-bold text-[#2c2416]">العودة للوطن</Link>
      </div>
    </div>
  );
}
