import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { and, eq, desc } from "drizzle-orm";
import { db } from "@/db";
import { memorials, wishes, photos, memories } from "@/db/schema";
import { getSessionUser } from "@/lib/auth";
import { MemorialManageForm } from "@/components/memorial-manage-form";
import { WishApprovalList } from "@/components/wish-approval-list";
import { ArrowLeft, ExternalLink } from "lucide-react";

export const metadata: Metadata = { title: "إدارة الصفحة", robots: { index: false, follow: false } };

export const dynamic = "force-dynamic";

export default async function MemorialManagePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const [row] = await db.select().from(memorials).where(eq(memorials.id, id)).limit(1);
  if (!row || row.deletedAt) notFound();
  if (row.ownerId !== user.id && user.role !== "admin" && user.role !== "superadmin") notFound();

  const wishRows = await db.select().from(wishes).where(eq(wishes.memorialId, row.id)).orderBy(desc(wishes.createdAt));
  const photoCount = (await db.select().from(photos).where(eq(photos.memorialId, row.id))).length;
  const memoryCount = (await db.select().from(memories).where(eq(memories.memorialId, row.id))).length;

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-12">
      <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-sm font-sub font-bold text-[#765238] hover:underline underline-offset-4">
        <ArrowLeft className="h-4 w-4" /> العودة للوحة
      </Link>

      <header className="mt-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-3xl text-[#3a2c1c] dark:text-[#f6ebdd]">{row.fullName}</h1>
          <p className="mt-1 text-sm text-[#8a6a4a]">
            {photoCount} صورة · {memoryCount} ذكريات · {wishRows.filter((w) => !w.approved).length} رسالة بانتظار المراجعة
          </p>
        </div>
        <Link href={`/memorial/${row.slug}`} target="_blank" className="pressable inline-flex items-center gap-2 rounded-xl border-2 border-[#c8a477] bg-[#fdf6ea] px-4 py-2 text-sm font-sub font-bold text-[#765238] hover:border-[#765238]">
          <ExternalLink className="h-4 w-4" /> معاينة الصفحة
        </Link>
      </header>

      <section className="mt-8 grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <MemorialManageForm memorial={{
            id: row.id,
            fullName: row.fullName,
            preferredName: row.preferredName ?? "",
            shortBio: row.shortBio ?? "",
            biography: row.biography ?? "",
            story: row.story ?? "",
            hobbies: row.hobbies ?? "",
            favoriteQuote: row.favoriteQuote ?? "",
            achievements: row.achievements ?? "",
            memorialPhrase: row.memorialPhrase ?? "",
            privacy: row.privacy,
            template: row.template,
            birthDate: row.birthDate ?? "",
            deathDate: row.deathDate ?? "",
            traits: (row.traits ?? []) as string[],
          }} />
        </div>
        <aside className="space-y-6">
          <div className="story-card p-6">
            <h2 className="font-sub font-bold text-[#765238]">حسابات المشاهدة</h2>
            <div className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-[#8a6a4a]">المشاهدات</span><span className="font-num font-bold text-[#3a2c1c]">{row.views}</span></div>
              <div className="flex justify-between"><span className="text-[#8a6a4a]">الخصوصية</span><span className="font-sub font-bold text-[#3a2c1c]">{row.privacy === "public" ? "عام" : row.privacy === "unlisted" ? "غير مدرج" : "خاص"}</span></div>
              <div className="flex justify-between"><span className="text-[#8a6a4a]">القالب</span><span className="font-sub font-bold text-[#3a2c1c]">{row.template}</span></div>
            </div>
          </div>
          <WishApprovalList wishes={wishRows.map((w) => ({
            id: w.id,
            authorName: w.authorName,
            text: w.text,
            approved: w.approved,
            createdAt: w.createdAt.toISOString(),
          }))} />
        </aside>
      </section>
    </div>
  );
}
