import type { Metadata } from "next";
import { getPlans, formatPrice, PLAN_DEFAULTS } from "@/lib/plans";
import { getSessionUser } from "@/lib/auth";
import { PricingPlans } from "@/components/pricing-plans";
import { ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "الباقات",
  description: "اختر الباقة المناسبة لعائلتك — مجانية أو بترقية يدوية بمراجعات إدارية.",
  alternates: { canonical: "/pricing" },
  openGraph: { title: "الباقات", description: "اختر الباقة المناسبة لعائلتك.", url: "/pricing", type: "website" },
};

export const dynamic = "force-dynamic";

export default async function PricingPage() {
  const user = await getSessionUser();
  const planRows = await getPlans();
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
      <header className="text-center max-w-2xl mx-auto">
        <p className="text-xs font-sub font-bold tracking-[0.3em] text-[#b96f49]">الباقات</p>
        <h1 className="mt-3 font-display font-extrabold text-4xl sm:text-5xl text-[#3a2c1c] dark:text-[#f6ebdd]">اختر باقة تناسب إرثك</h1>
        <p className="mt-4 text-base leading-8 text-[#6b4b2e] dark:text-[#c4b091]">
          الباقات تُدار يدويًا قبل التفعيل — أنت تطلب، والفريق يراجع الإيصالات ويفعّل الاشتراك.
        </p>
      </header>
      <PricingPlans plans={planRows.length ? planRows : [
        // graceful fallback when no plans exist
        { id: "free", name: PLAN_DEFAULTS.free.name, slug: "free", tagline: PLAN_DEFAULTS.free.tagline, priceCents: 0, currency: "SAR", billingPeriod: "monthly", limits: PLAN_DEFAULTS.free.limits, features: [...PLAN_DEFAULTS.free.features], isActive: true, sortOrder: 0 },
      ]} isAuthed={!!user} />
      <div className="mt-10 flex items-start gap-3 rounded-2xl border border-[#d9c3a0] bg-[#fdf6ea] p-5 text-sm text-[#6b4b2e] dark:border-[#3a3128] dark:bg-[#2a241b] dark:text-[#c4b091]">
        <ShieldCheck className="h-6 w-6 shrink-0 text-[#354436]" />
        <p><span className="font-sub font-bold">ملاحظة مهمة:</span> لا تُقَيَّم مدفوعات الباقات تلقائيًا بلا مراجعة. لكل طلب قيد إدارة. الإيصال يُرفَع ويُراجَع من المشرفين قبل تفعيل الباقة.</p>
      </div>
    </div>
  );
}
