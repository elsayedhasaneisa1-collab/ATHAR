"use client";

import Link from "next/link";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="relative grid min-h-[60vh] place-items-center bg-[#f6ebdd] dark:bg-[#1e1a13]">
      <div className="mx-auto max-w-xl px-6 py-20 text-center">
        <p className="font-num text-7xl font-extrabold text-[#4c3323]/70">500</p>
        <h1 className="mt-4 font-display font-extrabold text-2xl text-[#3a2c1c] dark:text-[#f6ebdd]">Temporary Error</h1>
        <p className="mt-3 text-sm leading-8 text-[#6b4b2e] dark:text-[#c4b091]">حدث خطأ مؤقت على الأرجح. أعد المحاولة، وإن استقام الأمر اطلب المساندة من الإدارة.</p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <button type="button" onClick={reset} className="pressable inline-flex items-center gap-2 rounded-2xl border-2 border-[#8a6a34] bg-gradient-to-b from-[#e2bb6d] to-[#d6a84f] px-6 py-2.5 font-sub font-bold text-[#2c2416]">إعادة المحاولة</button>
          <Link href="/" className="pressable inline-flex items-center gap-2 rounded-2xl border-2 border-[#c8a477] bg-[#fdf6ea] px-6 py-2.5 font-sub font-bold text-[#765238] hover:border-[#765238]">العودة للرئيسية</Link>
        </div>
      </div>
    </div>
  );
}
