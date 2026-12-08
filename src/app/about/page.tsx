import type { Metadata } from "next";
import { BookMarked, Feather, Heart } from "lucide-react";
import { Logo } from "@/components/logo";
import { DesertScene } from "@/components/desert-scene";

export const metadata: Metadata = {
  title: "عن ATHAR",
  description: "لماذا وُجدت أَثَر: مساحة تحفظ الأثر الإنساني وتُنقل الذكريات للأجيال القادمة.",
  alternates: { canonical: "/about" },
  openGraph: { title: "عن ATHAR", description: "مساحة تحفظ سيرة من نحب.", url: "/about", type: "website" },
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-14">
      <header className="text-center">
        <Logo size="lg" className="mx-auto" />
        <h1 className="mt-6 font-display font-extrabold text-4xl sm:text-5xl text-[#3a2c1c] dark:text-[#f6ebdd]">عن ATHAR</h1>
        <p className="mt-4 max-w-2xl mx-auto text-lg leading-9 text-[#6b4b2e] dark:text-[#c4b091]">
          أَثَر منصة رقمية لحفظ سير ونحو المحبّين من الناس. لا شبكة اجتماعية نمطية، ولا صفحة صامدة — بل مساحة تحفظ الأثر الإنساني.
        </p>
      </header>

      <div className="mt-12 grid sm:grid-cols-3 gap-4">
        {[
          { icon: BookMarked, title: "سيرة إنسانية", text: "رحلة الحياة، الصور، الأشياء المحبوبون، والاقتباسات — بأسلوب Editorial متناسق." },
          { icon: Feather, title: "ذكريات مكتوبة", text: "مذكرات ومواقف، لا صور وملفات فقط — كتابة تُحفَظ بحبٍّ." },
          { icon: Heart, title: "أجيال تعيد الربط", text: "شجرة العائلة والأرشيف يمنحان الأجيال اللاحقة صلةً مباشرة بأسلافها." },
        ].map((f) => (
          <div key={f.title} className="story-card p-6 text-center">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-[#d6a84f]/60 bg-[#f3e2c6] text-[#765238]"><f.icon className="h-6 w-6" /></span>
            <h2 className="mt-4 font-sub font-bold text-lg text-[#3a2c1c] dark:text-[#f6ebdd]">{f.title}</h2>
            <p className="mt-2 text-sm leading-7 text-[#6b4b2e]">{f.text}</p>
          </div>
        ))}
      </div>

      <div className="mt-12 overflow-hidden rounded-3xl border-2 border-[#c8a477]">
        <div className="aspect-[16/7]"><DesertScene /></div>
        <div className="absolute hidden" />
      </div>

      <p className="mt-10 text-center font-en-title text-xs tracking-[0.4em] text-[#a68a68]">ATHAR · أَثَر</p>
    </div>
  );
}
