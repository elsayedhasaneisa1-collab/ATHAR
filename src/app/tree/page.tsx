import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { eq, and, isNull, asc } from "drizzle-orm";
import { db } from "@/db";
import { familyMembers, memorials, familyTrees } from "@/db/schema";
import { getSessionUser } from "@/lib/auth";
import { TreeView } from "@/components/tree-view";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = { title: "شجرة العائلة", robots: { index: false, follow: false } };

export const dynamic = "force-dynamic";

export default async function TreePage({ searchParams }: { searchParams: Promise<{ memorial?: string }> }) {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  const { memorial: memorialId } = await searchParams;

  const myMemorials = await db.select().from(memorials).where(and(eq(memorials.ownerId, user.id), isNull(memorials.deletedAt))).orderBy(memorials.createdAt);
  const activeMemorial = (memorialId && myMemorials.find((m) => m.id === memorialId)) ?? myMemorials[0] ?? null;

  const members = activeMemorial
    ? await db.select().from(familyMembers).where(eq(familyMembers.memorialId, activeMemorial.id)).orderBy(asc(familyMembers.generation), asc(familyMembers.name))
    : [];

  const trees = await db.select().from(familyTrees).where(eq(familyTrees.ownerId, user.id)).limit(10);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
      <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-sm font-sub font-bold text-[#765238] hover:underline underline-offset-4">
        <ArrowLeft className="h-4 w-4" /> العودة للوحة
      </Link>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-3xl text-[#3a2c1c] dark:text-[#f6ebdd]">شجرة العائلة</h1>
          <p className="mt-1 text-sm text-[#6b4b2e] dark:text-[#c4b091]">أجيال العائلة في مساحة واحدة — أحياء الأحياء لا يُعرضون بلا موافقة.</p>
        </div>
        {myMemorials.length > 1 && (
          <div className="flex items-center gap-2 text-sm">
            <span className="font-sub font-bold text-[#4a3626]">الصفحة:</span>
            <div className="flex flex-wrap gap-1.5">
              {myMemorials.map((m) => (
                <Link key={m.id} href={`/tree?memorial=${m.id}`}
                  className={`rounded-full border-2 px-3 py-1 text-xs font-sub font-bold transition-all ${activeMemorial?.id === m.id ? "border-[#8a6a34] bg-gradient-to-b from-[#e2bb6d] to-[#d6a84f] text-[#2c2416]" : "border-[#d9c3a0] text-[#765238] hover:border-[#765238]"}`}>
                  {m.fullName}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      {activeMemorial ? (
        <TreeView
          members={members.map((m) => ({ id: m.id, name: m.name, gender: m.gender, relationship: m.relationship ?? "", generation: m.generation, isLiving: m.isLiving, birthDate: m.birthDate ?? "", deathDate: m.deathDate ?? "" }))}
          memorialName={activeMemorial.fullName}
        />
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed border-[#d9c3a0] p-12 text-center">
          <p className="text-sm text-[#8a6a4a]">أنشئ صفحة تذكارية أولًا، ثم أضف أفراد العائلة خلال مراحل الإنشاء.</p>
          <Link href="/create" className="mt-4 inline-flex items-center gap-2 rounded-xl border-2 border-[#8a6a34] bg-gradient-to-b from-[#e2bb6d] to-[#d6a84f] px-5 py-2.5 text-sm font-sub font-bold text-[#2c2416]">إنشاء صفحة</Link>
        </div>
      )}

      <section className="mt-8">
        <h2 className="font-sub font-bold text-lg text-[#3a2c1c] dark:text-[#f6ebdd]">أشجار محفوظة</h2>
        {trees.length === 0 ? (
          <p className="mt-2 text-sm text-[#8a6a4a]">لا توجد أشجار مستقلة محفوظة بعد.</p>
        ) : (
          <ul className="mt-3 grid sm:grid-cols-2 gap-3">
            {trees.map((t) => (
              <li key={t.id} className="story-card p-4">
                <p className="font-sub font-bold text-[#3a2c1c]">{t.title}</p>
                <p className="text-xs text-[#8a6a4a]">خصوصية: {t.privacy === "public" ? "عام" : t.privacy === "unlisted" ? "غير مدرج" : "خاص"}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
