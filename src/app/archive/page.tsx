import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { eq, desc, asc } from "drizzle-orm";
import { db } from "@/db";
import { archives, archiveItems } from "@/db/schema";
import { getSessionUser } from "@/lib/auth";
import { ArrowLeft, FileArchive, BookOpen } from "lucide-react";
import { ArchiveManager } from "@/components/archive-manager";

export const metadata: Metadata = { title: "الأرشيف العائلي", robots: { index: false, follow: false } };

export const dynamic = "force-dynamic";

export default async function ArchivePage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const myArchives = await db.select().from(archives).where(eq(archives.ownerId, user.id)).orderBy(desc(archives.createdAt));
  const allItems: Record<string, Awaited<ReturnType<typeof db.select<typeof archiveItems>>> = {};
  for (const a of myArchives) {
    allItems[a.id] = await db.select().from(archiveItems).where(eq(archiveItems.archiveId, a.id)).orderBy(asc(archiveItems.createdAt));
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12">
      <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-sm font-sub font-bold text-[#765238] hover:underline underline-offset-4">
        <ArrowLeft className="h-4 w-4" /> العودة للوحة
      </Link>
      <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-3xl text-[#3a2c1c] dark:text-[#f6ebdd]">الأرشيف العائلي</h1>
          <p className="mt-1 text-sm text-[#6b4b2e] dark:text-[#c4b091]">ألبومات ومستندات وتواريخ مهمة — المساهمات تُراجَع قبل النشر.</p>
        </div>
      </div>

      <ArchiveManager initialArchives={myArchives.map((a) => ({ id: a.id, title: a.title, description: a.description ?? "", privacy: a.privacy }))} />

      <div className="mt-10 space-y-6">
        {myArchives.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#d9c3a0] p-12 text-center">
            <FileArchive className="mx-auto h-10 w-10 text-[#c8a477]" />
            <p className="mt-3 font-sub font-bold text-[#3a2c1c] dark:text-[#f6ebdd]">لا أرشيف بعد</p>
            <p className="mt-1 text-xs text-[#8a6a4a]">أنشئ أرشيفًا أولًا بالأعلى.</p>
          </div>
        ) : (
          myArchives.map((a) => (
            <section key={a.id} className="story-card p-6">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#d6a84f]/60 bg-[#f3e2c6] text-[#765238]">
                  <BookOpen className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-sub font-bold text-lg text-[#3a2c1c] dark:text-[#f6ebdd]">{a.title}</h2>
                  {a.description ? <p className="text-xs text-[#8a6a4a]">{a.description}</p> : null}
                </div>
              </div>
              <ul className="mt-4 space-y-2">
                {(allItems[a.id] ?? []).length === 0 && <li className="text-sm text-[#a68a68]">لا عناصر بعد.</li>}
                {(allItems[a.id] ?? []).map((it) => (
                  <li key={it.id} className="rounded-xl border border-[#e3d2b8] bg-[#fdf6ea] px-4 py-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-sub font-bold text-[#3a2c1c] dark:text-[#f6ebdd] truncate">{it.title}</p>
                        {it.dateLabel && <p className="text-xs text-[#8a6a4a]">{it.dateLabel}</p>}
                        {it.text && <p className="mt-1 text-sm text-[#6b4b2e] leading-7 line-clamp-3">{it.text}</p>}
                      </div>
                      {it.isApproved ? <span className="rounded-full bg-[#354436]/10 px-2 py-0.5 text-[10px] font-sub font-bold text-[#354436]">منشور</span> : <span className="rounded-full bg-[#d6a84f]/15 px-2 py-0.5 text-[10px] font-sub font-bold text-[#765238]">بانتظار المراجعة</span>}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))
        )}
      </div>
    </div>
  );
}
