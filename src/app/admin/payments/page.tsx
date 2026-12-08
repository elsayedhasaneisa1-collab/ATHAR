import type { Metadata } from "next";
import { and, eq, desc } from "drizzle-orm";
import { db } from "@/db";
import { payments, plans, users } from "@/db/schema";
import { AdminShell } from "@/components/admin-shell";
import { PaymentActions } from "@/components/payment-actions";
import { formatPrice } from "@/lib/plans";

export const metadata: Metadata = { title: "المدفوعات", robots: { index: false, follow: false } };

export const dynamic = "force-dynamic";

export default async function AdminPaymentsPage() {
  const rows = await db
    .select({ payment: payments, plan: plans, user: users })
    .from(payments)
    .leftJoin(plans, eq(payments.planId, plans.id))
    .leftJoin(users, eq(payments.userId, users.id))
    .orderBy(desc(payments.createdAt))
    .limit(40);

  return (
    <AdminShell title="المدفوعات">
      <div className="space-y-3">
        {rows.length === 0 && <div className="rounded-2xl border border-dashed border-[#d9c3a0] p-12 text-center text-sm text-[#8a6a4a]">لا توجد مدفوعات بعد.</div>}
        {rows.map(({ payment: p, plan, user }) => (
          <div key={p.id} className="story-card p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl border-2 border-[#d6a84f]/60 bg-[#f3e2c6] text-[#765238] font-num">{formatPrice(p.amountCents, p.currency)}</span>
              <div>
                <p className="font-sub font-bold text-[#3a2c1c] dark:text-[#f6ebdd]">{plan?.name ?? "—"}</p>
                <p className="text-xs text-[#8a6a4a]">{user?.name ?? "—"} · {user?.email ?? "—"} · {new Date(p.createdAt).toLocaleDateString("ar-SA")}</p>
              </div>
            </div>
            <PaymentActions id={p.id} status={p.status} />
          </div>
        ))}
      </div>
    </AdminShell>
  );
}
