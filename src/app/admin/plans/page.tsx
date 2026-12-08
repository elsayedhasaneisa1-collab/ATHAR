import type { Metadata } from "next";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { plans } from "@/db/schema";
import { AdminShell } from "@/components/admin-shell";
import { PlanEditor } from "@/components/plan-editor";
import { formatPrice } from "@/lib/plans";

export const metadata: Metadata = { title: "الباقات", robots: { index: false, follow: false } };

export const dynamic = "force-dynamic";

export default async function AdminPlansPage() {
  const rows = await db.select().from(plans).orderBy(plans.sortOrder);
  return (
    <AdminShell title="الباقات">
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {rows.map((p) => (
          <div key={p.id} className="story-card p-5">
            <div className="flex items-start justify-between gap-2">
              <h2 className="font-display font-extrabold text-lg text-[#3a2c1c] dark:text-[#f6ebdd]">{p.name}</h2>
              <span className={`rounded-full px-2.5 py-1 text-[10px] font-sub font-bold ${p.isActive ? "bg-[#354436]/10 text-[#354436]" : "bg-[#b4553d]/10 text-[#8a3a24]"}`}>{p.isActive ? "مفعّلة" : "معطّلة"}</span>
            </div>
            <p className="mt-1 font-num text-xl font-extrabold text-[#765238]">{formatPrice(p.priceCents, p.currency)}</p>
            <p className="text-xs text-[#8a6a4a]">{p.tagline}</p>
            <div className="mt-3 grid grid-cols-2 gap-1.5 text-xs">
              <span className="rounded-lg bg-[#faf1e0] px-2 py-1.5 text-[#6b4b2e]">صفحات: {p.limits.memorials ?? "—"}</span>
              <span className="rounded-lg bg-[#faf1e0] px-2 py-1.5 text-[#6b4b2e]">صور: {p.limits.photos ?? "—"}</span>
              <span className="rounded-lg bg-[#faf1e0] px-2 py-1.5 text-[#6b4b2e]">التخزين: {p.limits.storageMB ?? "—"} MB</span>
              <span className="rounded-lg bg-[#faf1e0] px-2 py-1.5 text-[#6b4b2e]">المشرفون: {p.limits.admins ?? "—"}</span>
            </div>
            <PlanEditor id={p.id} slug={p.slug} name={p.name} tagline={p.tagline ?? ""} priceCents={p.priceCents} isActive={p.isActive} />
          </div>
        ))}
      </div>
    </AdminShell>
  );
}
