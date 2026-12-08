import type { Metadata } from "next";
import { and, isNull, desc } from "drizzle-orm";
import { db } from "@/db";
import { memorials, users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { AdminShell } from "@/components/admin-shell";

export const metadata: Metadata = { title: "الصفحات", robots: { index: false, follow: false } };

export const dynamic = "force-dynamic";

export default async function AdminMemorialsPage() {
  const rows = await db
    .select({ memorial: memorials, owner: users })
    .from(memorials)
    .leftJoin(users, eq(memorials.ownerId, users.id))
    .where(isNull(memorials.deletedAt))
    .orderBy(desc(memorials.createdAt))
    .limit(50);

  return (
    <AdminShell title="الصفحات التذكارية">
      <div className="overflow-hidden rounded-2xl border-2 border-[#d9c3a0] bg-[#fdf6ea]">
        <table className="w-full text-sm">
          <thead className="bg-[#f3e2c6]">
            <tr><th className="px-4 py-3 text-[#765238] font-sub font-bold">الاسم</th><th className="px-4 py-3 text-[#765238] font-sub font-bold">المالك</th><th className="px-4 py-3 text-[#765238] font-sub font-bold">الخصوصية</th><th className="px-4 py-3 text-[#765238] font-sub font-bold">المشاهدات</th></tr>
          </thead>
          <tbody className="divide-y divide-[#ead9bd]">
            {rows.map(({ memorial, owner }) => (
              <tr key={memorial.id} className="hover:bg-[#faf1e0]">
                <td className="px-4 py-3 font-sub font-bold text-[#3a2c1c]">{memorial.fullName}</td>
                <td className="px-4 py-3 text-[#6b4b2e]">{owner?.name ?? "—"}</td>
                <td className="px-4 py-3"><span className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-sub font-bold ${memorial.privacy === "public" ? "bg-[#354436]/10 text-[#354436]" : memorial.privacy === "unlisted" ? "bg-[#d6a84f]/20 text-[#765238]" : "bg-[#b4553d]/10 text-[#b4553d]"}`}>{memorial.privacy}</span></td>
                <td className="px-4 py-3 font-num text-[#765238]">{memorial.views}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
