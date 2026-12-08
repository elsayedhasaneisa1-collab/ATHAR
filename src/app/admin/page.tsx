import type { Metadata } from "next";
import { and, isNull, eq, count } from "drizzle-orm";
import { db } from "@/db";
import { users, memorials, payments, auditLogs } from "@/db/schema";
import { AdminShell } from "@/components/admin-shell";
import { Users, Heart, CreditCard, Shield } from "lucide-react";

export const metadata: Metadata = {
  title: "ATHAR Admin — لوحة إدارة المنصة",
  description: "مساحة إدارية مخصصة للمسؤولين عن إدارة منصة أَثَر.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const [{ totalUsers }] = await db.select({ totalUsers: count() }).from(users);
  const [{ totalMemorials }] = await db.select({ totalMemorials: count() }).from(memorials).where(isNull(memorials.deletedAt));
  const [{ pendingPay }] = await db.select({ pendingPay: count() }).from(payments).where(eq(payments.status, "pending"));
  const [{ recentAudit }] = await db.select({ recentAudit: count() }).from(auditLogs).where(eq(auditLogs.action, "user.login"));

  const stats = [
    { label: "المستخدمون", value: totalUsers, icon: Users, href: "/admin/users", accent: "#d6a84f" },
    { label: "الصفحات التذكارية", value: totalMemorials, icon: Heart, href: "/admin/memorials", accent: "#354436" },
    { label: "مدفوعات معلّقة", value: pendingPay, icon: CreditCard, href: "/admin/payments", accent: "#b96f49" },
    { label: "سجلات دخول حديثة", value: recentAudit, icon: Shield, href: "/admin/audit", accent: "#765238" },
  ];

  return (
    <AdminShell title="لوحة الإدارة">
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <a key={s.label} href={s.href} className="story-card p-5 transition-transform hover:-translate-y-0.5">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border-2" style={{ borderColor: s.accent + "55", color: s.accent, background: s.accent + "14" }}>
              <s.icon className="h-5 w-5" />
            </span>
            <p className="mt-3 font-num text-3xl font-extrabold text-[#3a2c1c] dark:text-[#f6ebdd]">{s.value}</p>
            <p className="mt-1 text-xs font-sub text-[#8a6a4a]">{s.label}</p>
          </a>
        ))}
      </div>

      <div className="mt-8 story-card p-6 text-sm leading-7 text-[#6b4b2e] dark:text-[#c4b091]">
        <h2 className="font-sub font-bold text-[#3a2c1c] dark:text-[#f6ebdd]">مساحة إدارية</h2>
        <ul className="mt-2 list-disc pr-5 space-y-1">
          <li>لا تُنشر هنا بيانات شخصية أو إحصائيات خاصة خارج لوحة الإدارة.</li>
          <li>جميع الإجراءات تُسجَّل في سجل تدقيق (سجل المشرفين).</li>
          <li>مسارات الإدارة تحمي صلاحيتها على الخادم: لا تُنشر أخطاء أو المسارات الداخلية.</li>
        </ul>
      </div>
    </AdminShell>
  );
}
