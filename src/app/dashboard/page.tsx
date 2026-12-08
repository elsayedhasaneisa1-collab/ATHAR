import type { Metadata } from "next";
import Link from "next/link";
import { and, isNull, eq, count } from "drizzle-orm";
import { db } from "@/db";
import { memorials, wishes, notifications, payments } from "@/db/schema";
import { getSessionUser } from "@/lib/auth";
import { getUserPlan, planLabel } from "@/lib/plans";
import { redirect } from "next/navigation";
import { BookOpen, Users, ShieldCheck, Crown, ArrowLeft, Heart } from "lucide-react";

export const metadata: Metadata = { title: "لوحة التحكم", robots: { index: false, follow: false } };

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const [{ total }] = await db.select({ total: count() }).from(memorials).where(and(eq(memorials.ownerId, user.id), isNull(memorials.deletedAt)));
  const [{ openWishes }] = await db
    .select({ openWishes: count() })
    .from(wishes)
    .innerJoin(memorials, eq(wishes.memorialId, memorials.id))
    .where(and(eq(memorials.ownerId, user.id), eq(wishes.approved, false)));
  const [{ unreadNotifs }] = await db
    .select({ unreadNotifs: count() })
    .from(notifications)
    .where(and(eq(notifications.userId, user.id), isNull(notifications.readAt)));
  const [{ pendingPay }] = await db.select({ pendingPay: count() }).from(payments).where(and(eq(payments.userId, user.id), eq(payments.status, "pending")));
  const { plan } = await getUserPlan(user.id);

  const myMemorials = await db
    .select()
    .from(memorials)
    .where(and(eq(memorials.ownerId, user.id), isNull(memorials.deletedAt)))
    .orderBy(memorials.createdAt);

  const stats = [
    { label: "صفحتي التذكارية", value: total as number, icon: BookOpen, href: "/dashboard/memorials" },
    { label: "رسائل قيد المراجعة", value: openWishes as number, icon: Heart, href: "/dashboard/notifications" },
    { label: "إشعارات غير مقروءة", value: unreadNotifs as number, icon: Users, href: "/dashboard/notifications" },
    { label: "مدفوعات معلّقة", value: pendingPay as number, icon: Crown, href: "/dashboard/subscription" },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-[#3a2c1c] dark:text-[#f6ebdd]">أهلاً، {user.name}</h1>
          <p className="mt-2 text-sm leading-7 text-[#6b4b2e] dark:text-[#c4b091]">لوحة تحفظ الأثر — لا تحرير صور، بل إدارة محتواك بأمان.</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="rounded-full border-2 border-[#d6a84f] bg-[#fdf6ea] px-4 py-1.5 text-xs font-sub font-bold text-[#765238]">
            {planLabel(plan.slug)} — {plan.limits.memorials ? `${plan.limits.memorials} صفحات` : ""}
          </span>
          <Link href="/create" className="pressable inline-flex items-center gap-2 rounded-xl border-2 border-[#8a6a34] bg-gradient-to-b from-[#e2bb6d] to-[#d6a84f] px-5 py-2.5 text-sm font-sub font-bold text-[#2c2416]">
            <BookOpen className="h-4 w-4" /> إنشاء صفحة
          </Link>
        </div>
      </header>

      <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="story-card p-5 transition-transform hover:-translate-y-0.5">
            <s.icon className="h-6 w-6 text-[#b96f49]" />
            <p className="mt-3 font-num text-3xl font-extrabold text-[#3a2c1c] dark:text-[#f6ebdd]">{s.value}</p>
            <p className="mt-1 text-xs font-sub text-[#8a6a4a]">{s.label}</p>
          </Link>
        ))}
      </div>

      <section className="mt-10">
        <div className="flex items-center justify-between">
          <h2 className="font-sub font-bold text-2xl text-[#3a2c1c] dark:text-[#f6ebdd]">صفحاتي التذكارية</h2>
          <Link href="/create" className="text-sm font-sub font-bold text-[#765238] dark:text-[#e0c38d] inline-flex items-center gap-1 hover:underline underline-offset-4">
            إضافة صفحة <ArrowLeft className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-4 grid md:grid-cols-2 gap-4">
          {myMemorials.length === 0 && (
            <div className="md:col-span-2 rounded-2xl border border-dashed border-[#d9c3a0] p-10 text-center">
              <p className="text-[#8a6a4a]">لا تملك صفحات بعد — ابدأ منذ الآن.</p>
              <Link href="/create" className="mt-3 inline-flex items-center gap-2 rounded-xl border-2 border-[#8a6a34] bg-gradient-to-b from-[#e2bb6d] to-[#d6a84f] px-6 py-2 text-sm font-sub font-bold text-[#2c2416]">إنشاء أول صفحة</Link>
            </div>
          )}
          {myMemorials.map((m) => (
            <Link key={m.id} href={`/dashboard/memorials/${m.id}`} className="story-card p-5 flex items-center gap-4 transition-transform hover:-translate-y-0.5">
              <span className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-[#d6a84f]/60 bg-gradient-to-b from-[#fdf6ea] to-[#eddcbc] text-xl font-display font-extrabold text-[#765238]">
                {m.profileImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={m.profileImage} alt="" className="h-full w-full object-cover" />
                ) : (
                  m.fullName.charAt(0)
                )}
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="truncate font-display font-extrabold text-base text-[#3a2c1c] dark:text-[#f6ebdd]">{m.fullName}</h3>
                <p className="mt-0.5 text-xs text-[#8a6a4a]">
                  {m.birthDate ? new Date(m.birthDate).getFullYear() : "—"} · {m.deathDate ? new Date(m.deathDate).getFullYear() : "—"}
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-sub font-bold ${m.privacy === "public" ? "bg-[#354436]/10 text-[#354436]" : m.privacy === "unlisted" ? "bg-[#d6a84f]/20 text-[#765238]" : "bg-[#b4553d]/10 text-[#b4553d]"}`}>
                    {m.privacy === "public" ? "عام" : m.privacy === "unlisted" ? "غير مدرج" : "خاص"}
                  </span>
                  <span className="text-xs font-num text-[#8a6a4a]">{m.views} مشاهدة</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
