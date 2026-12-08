import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "الشروط والأحكام",
  description: "الشروط والأحكام لاستخدام منصة أَثَر.",
  robots: { index: true, follow: true },
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-12 prose prose-lg max-w-none">
      <h1 className="font-display font-extrabold text-3xl text-[#3a2c1c] dark:text-[#f6ebdd]">الشروط والأحكام</h1>
      <p className="mt-2 text-xs text-[#8a6a4a]">آخر تحديث: 2026</p>
      <div className="mt-6 space-y-4 text-[#4a3626] dark:text-[#d8c4a2] leading-8">
        <p><strong>1. قبول الاستخدام</strong> — باستخدامك ATHAR فإنك توافق على هذه الشروط. إن كنت لا توافق، تجنَّب استخدام المنصة.</p>
        <p><strong>2. المحتوى والخصوصية</strong> — أنت مسؤول عن المحتوى الذي تنشره. الصور والرسائل لا تُشارك علنًا إلا إذا اخترت مستوى خصوصية عامًا، ولا تُقدَّم للعلن إلا إذا وافق عليها أصحابها أو شركاء المحتوى.</p>
        <p><strong>3. المحتوى المحظور</strong> — لا تنشر محتوى ينتهك الخصوصية أو الحظر أو الحقوق. نشاط غير قانوني يُزال فوراً ويُحظر حسابه.</p>
        <p><strong>4. الضمانات</strong> — المنصة توفر أدوات لحفظ الذكريات. لا تضمن توفرها 100%، لكننا نسخ احتياطية مدروسة.</p>
        <p><strong>5. التعديل</strong> — قد نُعدّل الشروط دوريًا، والتعديل يُنشر في الموقع قبل سريانه.</p>
      </div>
    </div>
  );
}
