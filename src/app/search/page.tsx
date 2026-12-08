import type { Metadata } from "next";
import Link from "next/link";
import { and, eq, isNull, like, desc, or } from "drizzle-orm";
import { db } from "@/db";
import { memorials } from "@/db/schema";
import { Search, Eye } from "lucide-react";

export const metadata: Metadata = {
  title: "بحث",
  description: "ابحث في الصفحات التذكارية العامة عن أشخاص وذكريات.",
  robots: { index: false, follow: true },
};

export const dynamic = "force-dynamic";

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const query = (q ?? "").trim();
  const rows = query
    ? await db.select().from(memorials).where(and(
        eq(memorials.privacy, "public"),
        isNull(memorials.deletedAt),
        or(
          like(memorials.fullName, `%${query}%`),
          like(memorials.preferredName ?? "", `%${query}%`)
        )
      )).orderBy(desc(memorials.createdAt)).limit(24)
    : [];

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="font-display font-extrabold text-3xl text-[#3a2c1c] dark:text-[#f6ebdd]">البحث</h1>
      <form role="search" className="mt-6">
        <div className="flex items-center gap-2 rounded-2xl border-2 border-[#d9c3a0] bg-[#fdf6ea] p-2">
          <Search className="mr-3 h-5 w-5 text-[#a68a68]" />
          <input name="q" defaultValue={query} autoFocus placeholder="اسم شخص، أو اسم مسجل…" className="flex-1 bg-transparent px-1 py-2 text-sm outline-none" aria-label="كلمة البحث" />
          <button type="submit" className="pressable rounded-xl bg-gradient-to-b from-[#e2bb6d] to-[#d6a84f] border-2 border-[#8a6a34] px-5 py-2 text-sm font-sub font-bold text-[#2c2416]">بحث</button>
        </div>
      </form>

      <div className="mt-8 space-y-3">
        {query && rows.length === 0 && (
          <div className="rounded-2xl border border-dashed border-[#d9c3a0] p-10 text-center">
            <p className="font-sub font-bold text-[#3a2c1c] dark:text-[#f6ebdd]">لا توجد نتائج</p>
            <p className="mt-1 text-sm text-[#8a6a4a]">جرِّب اسمًا آخر أو راجع الاستكشاف.</p>
          </div>
        )}
        {rows.map((m) => (
          <Link key={m.id} href={`/memorial/${m.slug}`} className="story-card flex items-center gap-4 p-5 transition-transform hover:-translate-y-0.5">
            <span className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-[#d6a84f]/60 bg-gradient-to-b from-[#fdf6ea] to-[#eddcbc] font-display font-extrabold text-[#765238]">
              {m.profileImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={m.profileImage} alt="" className="h-full w-full object-cover" />
              ) : m.fullName.charAt(0)}
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="truncate font-display font-extrabold text-lg text-[#3a2c1c] dark:text-[#f6ebdd]">{m.fullName}</h2>
              {m.preferredName ? <p className="text-xs text-[#8a6a4a]">بماذا كان يُعرف: {m.preferredName}</p> : null}
            </div>
            <span className="inline-flex items-center gap-1 text-xs text-[#8a6a4a]"><Eye className="h-3.5 w-3.5" /> {m.views}</span>
          </Link>
        ))}
        {!query && (
          <p className="rounded-2xl border border-dashed border-[#d9c3a0] p-10 text-center text-sm text-[#8a6a4a]">ابدأ بالبحث عن أشخاص أو راجع <Link href="/explore" className="font-bold text-[#765238] underline underline-offset-4">الاستكشاف</Link></p>
        )}
      </div>
    </div>
  );
}
