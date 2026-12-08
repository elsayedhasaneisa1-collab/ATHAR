import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "سياسة الخصوصية",
  description: "سياسة الخصوصية وسياسة جمع البيانات في منصة أَثَر.",
  robots: { index: true, follow: true },
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="font-display font-extrabold text-3xl text-[#3a2c1c] dark:text-[#f6ebdd]">سياسة الخصوصية</h1>
      <p className="mt-2 text-xs text-[#8a6a4a]">آخر تحديث: 2026</p>
      <div className="mt-6 space-y-4 text-[#4a3626] dark:text-[#d8c4a2] leading-8">
        <p><strong>1. البيانات</strong> — نجمع بياناتك: الاسم والبريد وبيانات تسجيل الدخول. لا نشاركها مع طرف ثالث.</p>
        <p><strong>2. المحتوى</strong> — أنت تملك محتواك. صورك وسير عائلتك تبقى الخاصة إلا إذا اخترت مستوى عامًا.</p>
        <p><strong>3. الإشعارات والحظر</strong> — نوصي بـ”عدم الإزعاج”: نجهّز سجل مراجعات للرسائل والمساهمات قبل نشرها.</p>
        <p><strong>4. الإيقاف والحذف</strong> — يمكنك طلب حذف حسابك في أي وقت؛ يُعطّل الحساب ويُحذف محتواه لاحقًا.</p>
        <p><strong>5. موافقة مسبقة</strong> — لا نُنشر محتوى أو صور أحد علنًا بلا موافقة صاحبه.</p>
      </div>
    </div>
  );
}
