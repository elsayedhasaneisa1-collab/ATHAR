import type { Metadata } from "next";
import { Mail, MapPin, MessageCircle } from "lucide-react";

export const metadata: Metadata = {
  title: "تواصل معنا",
  description: "تواصل مع فريق أَثَر — الدعم أو الاقتراحات أو الإبلاغ عن محتوى.",
  alternates: { canonical: "/contact" },
  openGraph: { title: "تواصل معنا", description: "تواصل مع فريق أَثَر.", url: "/contact", type: "website" },
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-14">
      <h1 className="font-display font-extrabold text-4xl text-[#3a2c1c] dark:text-[#f6ebdd] text-center">تواصل معنا</h1>
      <p className="mt-4 text-center leading-8 text-[#6b4b2e] dark:text-[#c4b091]">نرحب بأسئلة الدعم والاقتراحات. الرسائل تُردُّ ضمن دورة الأعمال.</p>
      <div className="mt-8 grid sm:grid-cols-2 gap-4">
        <a href="mailto:hello@athar.example" className="story-card flex items-start gap-3 p-5 transition-all hover:-translate-y-0.5">
          <Mail className="h-6 w-6 text-[#b96f49]" />
          <div><p className="font-sub font-bold text-[#3a2c1c] dark:text-[#f6ebdd]">البريد الإلكتروني</p><p className="mt-1 text-sm text-[#6b4b2e]" dir="ltr" style={{ textAlign: "right" }}>hello@athar.example</p></div>
        </a>
        <a href="/" className="story-card flex items-start gap-3 p-5 transition-all hover:-translate-y-0.5">
          <MessageCircle className="h-6 w-6 text-[#b96f49]" />
          <div><p className="font-sub font-bold text-[#3a2c1c] dark:text-[#f6ebdd]">الوضع</p><p className="mt-1 text-sm text-[#6b4b2e]">أطلل على حالة الخدمة عبر الصفحة الرئيسية</p></div>
        </a>
        <a href="/" className="story-card flex items-start gap-3 p-5 transition-all hover:-translate-y-0.5">
          <MapPin className="h-6 w-6 text-[#b96f49]" />
          <div><p className="font-sub font-bold text-[#3a2c1c] dark:text-[#f6ebdd]">التركيز</p><p className="mt-1 text-sm text-[#6b4b2e]">حلول رقمية عربية لحفظ الإرث الإنساني</p></div>
        </a>
      </div>
    </div>
  );
}
