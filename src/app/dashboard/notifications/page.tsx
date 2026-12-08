import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { and, eq, isNull, desc, count } from "drizzle-orm";
import { db } from "@/db";
import { notifications } from "@/db/schema";
import { getSessionUser } from "@/lib/auth";
import { ArrowLeft, Bell, CheckCheck } from "lucide-react";
import { NotificationsList } from "@/components/notifications-list";

export const metadata: Metadata = { title: "الإشعارات", robots: { index: false, follow: false } };

export const dynamic = "force-dynamic";

export default async function NotificationsPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  const rows = await db.select().from(notifications).where(eq(notifications.userId, user.id)).orderBy(desc(notifications.createdAt)).limit(40);

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12">
      <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-sm font-sub font-bold text-[#765238] hover:underline underline-offset-4">
        <ArrowLeft className="h-4 w-4" /> العودة للوحة
      </Link>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display font-extrabold text-3xl text-[#3a2c1c] dark:text-[#f6ebdd]">الإشعارات</h1>
        {rows.some((r) => !r.readAt) && (
          <form action="/api/dashboard/notifications" method="POST">
            <input type="hidden" name="action" value="mark-all" />
            <button type="submit" className="pressable inline-flex items-center gap-2 rounded-xl border-2 border-[#c8a477] bg-[#fdf6ea] px-4 py-2 text-sm font-sub font-bold text-[#765238] hover:border-[#765238]">
              <CheckCheck className="h-4 w-4" /> تعليم الكل كمقروء
            </button>
          </form>
        )}
      </div>
      <div className="mt-6">
        <NotificationsList notifications={rows.map((r) => ({
          id: r.id, title: r.title, body: r.body ?? "", link: r.link ?? "", type: r.type,
          read: !!r.readAt, createdAt: r.createdAt.toISOString(),
        }))} />
      </div>
    </div>
  );
}
