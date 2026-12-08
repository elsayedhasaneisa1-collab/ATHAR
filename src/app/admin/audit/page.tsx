import type { Metadata } from "next";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { auditLogs, users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { AdminShell } from "@/components/admin-shell";

export const metadata: Metadata = { title: "سجل التدقيق", robots: { index: false, follow: false } };

export const dynamic = "force-dynamic";

export default async function AdminAuditPage() {
  const rows = await db
    .select({ log: auditLogs, actor: users })
    .from(auditLogs)
    .leftJoin(users, eq(auditLogs.actorId, users.id))
    .orderBy(desc(auditLogs.createdAt))
    .limit(60);

  return (
    <AdminShell title="سجل التدقيق">
      <div className="overflow-hidden rounded-2xl border-2 border-[#d9c3a0] bg-[#fdf6ea]">
        <table className="w-full text-sm">
          <thead className="bg-[#f3e2c6]">
            <tr><th className="px-4 py-3 text-[#765238] font-sub font-bold">الفعل</th><th className="px-4 py-3 text-[#765238] font-sub font-bold">المصدر</th><th className="px-4 py-3 text-[#765238] font-sub font-bold">الوقت</th></tr>
          </thead>
          <tbody className="divide-y divide-[#ead9bd]">
            {rows.map(({ log, actor }) => (
              <tr key={log.id} className="hover:bg-[#faf1e0]">
                <td className="px-4 py-3 font-sub font-bold text-[#3a2c1c]">{log.action}</td>
                <td className="px-4 py-3 text-[#6b4b2e]">{actor?.name ?? "النظام"}</td>
                <td className="px-4 py-3 text-[#8a6a4a] text-xs">{new Date(log.createdAt).toLocaleString("ar-SA")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
