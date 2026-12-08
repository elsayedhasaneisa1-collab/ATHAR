import type { Metadata } from "next";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { AdminShell } from "@/components/admin-shell";

export const metadata: Metadata = { title: "المستخدمون", robots: { index: false, follow: false } };

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const rows = await db.select().from(users).orderBy(desc(users.createdAt)).limit(50);
  return (
    <AdminShell title="المستخدمون">
      <div className="overflow-hidden rounded-2xl border-2 border-[#d9c3a0] bg-[#fdf6ea]">
        <table className="w-full text-sm">
          <thead className="bg-[#f3e2c6] text-right">
            <tr><th className="px-4 py-3 text-[#765238] font-sub font-bold">الاسم</th><th className="px-4 py-3 text-[#765238] font-sub font-bold">البريد</th><th className="px-4 py-3 text-[#765238] font-sub font-bold">الدور</th><th className="px-4 py-3 text-[#765238] font-sub font-bold">آخر دخول</th></tr>
          </thead>
          <tbody className="divide-y divide-[#ead9bd]">
            {rows.map((u) => (
              <tr key={u.id} className="hover:bg-[#faf1e0]">
                <td className="px-4 py-3 font-sub font-bold text-[#3a2c1c]">{u.name}</td>
                <td className="px-4 py-3 text-[#6b4b2e]" dir="ltr" style={{ textAlign: "right" }}>{u.email}</td>
                <td className="px-4 py-3"><span className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-sub font-bold ${u.role === "superadmin" ? "bg-[#765238] text-[#f6ebdd]" : u.role === "admin" ? "bg-[#354436]/15 text-[#354436]" : "bg-[#e8d3ae] text-[#765238]"}`}>{u.role}</span></td>
                <td className="px-4 py-3 text-[#8a6a4a]">{u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleDateString("ar-SA") : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
