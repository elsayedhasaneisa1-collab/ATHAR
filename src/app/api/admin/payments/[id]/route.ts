import { NextRequest, NextResponse } from "next/server";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { payments, plans, subscriptions, notifications, users } from "@/db/schema";
import { getSessionUser, audit } from "@/lib/auth";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  if (user.role !== "admin" && user.role !== "superadmin") return NextResponse.json({ error: "غير مصرح" }, { status: 403 });

  const { id } = await params;
  const [pay] = await db.select().from(payments).where(eq(payments.id, id)).limit(1);
  if (!pay) return NextResponse.json({ error: "غير موجود" }, { status: 404 });

  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 }); }
  const { status } = (body ?? {}) as Record<string, unknown>;
  if (status !== "approved" && status !== "rejected") return NextResponse.json({ error: "حالة غير صالحة" }, { status: 400 });

  await db.update(payments).set({ status, reviewedBy: user.id, reviewedAt: new Date() }).where(eq(payments.id, id));

  // Approve → activate subscription
  if (status === "approved") {
    const [plan] = await db.select().from(plans).where(eq(plans.id, pay.planId)).limit(1);
    if (plan) {
      const now = new Date();
      const lengthDays = plan.limits?.lengthDays ?? 365;
      const graceDays = plan.limits?.graceDays ?? 0;
      const endsAt = plan.slug === "lifetime" ? null : new Date(now.getTime() + lengthDays * 24 * 60 * 60 * 1000);
      const graceEnds = graceDays ? new Date(now.getTime() + graceDays * 24 * 60 * 60 * 1000) : null;
      await db.insert(subscriptions).values({
        userId: pay.userId,
        planId: plan.id,
        status: "active",
        startsAt: now,
        endsAt,
        gracePeriodEnds: graceEnds,
      });
      await db.insert(notifications).values({
        userId: pay.userId,
        type: "subscription",
        title: "تم تفعيل اشتراكك",
        body: `الباقة ${plan.name} مفعّلة الآن.`,
        link: "/dashboard/subscription",
      });
    }
  } else {
    await db.insert(notifications).values({
      userId: pay.userId,
      type: "payment",
      title: "تم رفض الطلب",
      body: "تم رفض طلبك للباقة؛ تواصل مع الإدارة للمساعدة.",
      link: "/dashboard/subscription",
    });
  }

  await audit(user.id, `payment.${status}`, "payment", pay.id, { reviewedBy: user.id });
  return NextResponse.json({ ok: true });
}
