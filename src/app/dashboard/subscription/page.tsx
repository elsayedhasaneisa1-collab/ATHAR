import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { and, eq, desc } from "drizzle-orm";
import { db } from "@/db";
import { payments, subscriptions, plans } from "@/db/schema";
import { getSessionUser } from "@/lib/auth";
import { getUserPlan, formatPrice } from "@/lib/plans";
import { ArrowLeft, CreditCard, CheckCircle2, Clock, CircleX } from "lucide-react";

export const metadata: Metadata = { title: "الاشتراك", robots: { index: false, follow: false } };

export const dynamic = "force-dynamic";

export default async function SubscriptionPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  const { plan, subscription } = await getUserPlan(user.id);

  const myPayments = await db.select({ payments: payments, plan: plans }).from(payments).innerJoin(plans, eq(payments.planId, plans.id)).where(eq(payments.userId, user.id)).orderBy(desc(payments.createdAt));

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12">
      <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-sm font-sub font-bold text-[#765238] hover:underline underline-offset-4">
        <ArrowLeft className="h-4 w-4" /> العودة للوحة
      </Link>
      <h1 className="mt-5 font-display font-extrabold text-3xl text-[#3a2c1c] dark:text-[#f6ebdd]">الاشتراك والدفع</h1>

      <div className="mt-6 grid sm:grid-cols-2 gap-4">
        <div className="story-card p-6">
          <p className="text-xs font-sub font-bold text-[#b96f49]">الباقة الحالية</p>
          <p className="mt-2 font-display text-2xl font-extrabold text-[#3a2c1c] dark:text-[#f6ebdd]">{plan.name}</p>
          <p className="mt-1 text-sm text-[#8a6a4a]">{plan.tagline}</p>
          {subscription?.endsAt ? (
            <p className="mt-3 text-xs text-[#8a6a4a]">ينتهي في: {new Date(subscription.endsAt).toLocaleDateString("ar-SA")}</p>
          ) : plan.slug === "lifetime" ? (
            <p className="mt-3 text-xs font-sub font-bold text-[#354436]">اشتراك مدى الحياة</p>
          ) : plan.slug === "free" ? (
            <p className="mt-3 text-xs text-[#8a6a4a]">باقة مجانية</p>
          ) : null}
          <Link href="/pricing" className="pressable mt-4 inline-flex items-center gap-2 rounded-xl border-2 border-[#c8a477] bg-[#fdf6ea] px-4 py-2 text-sm font-sub font-bold text-[#765238] hover:border-[#765238]">
            الباقات
          </Link>
        </div>
        <div className="story-card p-6">
          <p className="text-xs font-sub font-bold text-[#b96f49]">حدود الباقة</p>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-[#8a6a4a]">الصفحات</dt><dd className="font-num font-bold text-[#3a2c1c]">{plan.limits.memorials}</dd></div>
            <div className="flex justify-between"><dt className="text-[#8a6a4a]">الصور</dt><dd className="font-num font-bold text-[#3a2c1c]">{plan.limits.photos}</dd></div>
            <div className="flex justify-between"><dt className="text-[#8a6a4a]">التخزين MB</dt><dd className="font-num font-bold text-[#3a2c1c]">{plan.limits.storageMB}</dd></div>
            <div className="flex justify-between"><dt className="text-[#8a6a4a]">المشرفون</dt><dd className="font-num font-bold text-[#3a2c1c]">{plan.limits.admins}</dd></div>
          </dl>
        </div>
      </div>

      <section className="mt-8">
        <h2 className="font-sub font-bold text-xl text-[#3a2c1c] dark:text-[#f6ebdd]">سجل الدفع</h2>
        <div className="mt-4 space-y-3">
          {myPayments.length === 0 && (
            <div className="rounded-2xl border border-dashed border-[#d9c3a0] p-8 text-center text-sm text-[#8a6a4a]">لا توجد مدفوعات بعد.</div>
          )}
          {myPayments.map(({ payments: p, plan: pl }) => (
            <div key={p.id} className="story-card flex flex-wrap items-center justify-between gap-3 p-5">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl border-2 border-[#d6a84f]/60 bg-[#f3e2c6] text-[#765238]">
                  <CreditCard className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-sub font-bold text-[#3a2c1c]">{pl.name}</p>
                  <p className="text-xs text-[#8a6a4a]">{formatPrice(p.amountCents, p.currency)} · {new Date(p.createdAt).toLocaleDateString("ar-SA")}</p>
                </div>
              </div>
              <span className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1 text-xs font-sub font-bold ${p.status === "approved" ? "border-[#354436]/50 bg-[#354436]/10 text-[#354436]" : p.status === "rejected" ? "border-[#b4553d]/50 bg-[#b4553d]/10 text-[#8a3a24]" : "border-[#d6a84f]/60 bg-[#d6a84f]/15 text-[#765238]"}`}>
                {p.status === "approved" ? <CheckCircle2 className="h-3.5 w-3.5" /> : p.status === "rejected" ? <CircleX className="h-3.5 w-3.5" /> : <Clock className="h-3.5 w-3.5" />}
                {p.status === "approved" ? "مقبول" : p.status === "rejected" ? "مرفوض" : "قيد المراجعة"}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
