import type { Metadata } from "next";
import Link from "next/link";
import { eq, and, isNull, like, desc } from "drizzle-orm";
import { db } from "@/db";
import { memorials } from "@/db/schema";
import { Search, Eye, MapPin } from "lucide-react";
import { absUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "استكشف الذكريات",
  description: "اكتشف الصفحات التذكارية العامة والأشخاص الذين يستحقون أن تُحفَظ ذكراهم.",
  alternates: { canonical: "/explore" },
  openGraph: {
    title: "اكتشف الحكايات التي تستحق أن تبقى",
    description: "استكشف الصفحات التذكارية العامة على ATHAR.",
    url: absUrl("/explore"),
    type: "website",
    locale: "ar_SA",
  },
};

export const dynamic = "force-dynamic";

export default async function ExplorePage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const query = (q ?? "").trim();

  const rows = await db
    .select()
    .from(memorials)
    .where(
      and(
        eq(memorials.privacy, "public"),
        isNull(memorials.deletedAt),
        query ? like(memorials.fullName, `%${query}%`) : undefined
      )
    )
    .orderBy(desc(memorials.createdAt))
    .limit(24);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
      <header className="text-center">
        <p className="text-xs font-sub font-bold tracking-[0.3em] text-[#b96f49]">ATHAR — أَثَر</p>
        <h1 className="mt-3 font-display font-extrabold text-4xl sm:text-5xl text-[#3a2c1c] dark:text-[#f6ebdd]">
          اكتشف الحكايات<br /><span className="gold-shimmer">التي تستحق أن تبقى</span>
        </h1>
        <p className="mt-4 max-w-xl mx-auto text-base leading-8 text-[#6b4b2e] dark:text-[#c4b091]">
          صفحات عامة مبنية بحبّ من عائلات تتذكر من تركوا خلفهم. لا تكشف بيانات أحد بلا إذنه.
        </p>
        <form className="mt-6 mx-auto max-w-xl" role="search">
          <div className="flex items-center gap-2 rounded-2xl border-2 border-[#d9c3a0] bg-[#fdf6ea] p-2 shadow-[0_10px_30px_-16px_rgba(72,48,24,0.5)]">
            <Search className="mr-3 h-5 w-5 text-[#a68a68]" />
            <input type="search" name="q" defaultValue={query} placeholder="ابحث بالاسم…" className="flex-1 bg-transparent px-1 py-2 text-sm outline-none" aria-label="بحث بالاسم" />
            <button type="submit" className="pressable rounded-xl border-2 border-[#8a6a34] bg-gradient-to-b from-[#e2bb6d] to-[#d6a84f] px-5 py-2 text-sm font-sub font-bold text-[#2c2416]">بحث</button>
          </div>
        </form>
      </header>

      <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {rows.length === 0 && (
          <div className="col-span-full rounded-3xl border border-dashed border-[#d9c3a0] bg-[#fdf6ea] p-12 text-center">
            <MapPin className="mx-auto h-10 w-10 text-[#c8a477]" />
            <h2 className="mt-4 font-sub font-bold text-xl text-[#3a2c1c] dark:text-[#f6ebdd]">لا توجد صفحات بعد</h2>
            <p className="mt-2 text-sm text-[#6b4b2e]">{query ? "لم نعثر على نتيجة — جرّب اسمًا آخر." : "لا توجد صفحات عامة بعد، لكنك أول من قد ينشئ واحدة."}</p>
            <Link href="/create" className="pressable mt-6 inline-flex items-center gap-2 rounded-xl border-2 border-[#8a6a34] bg-gradient-to-b from-[#e2bb6d] to-[#d6a84f] px-6 py-2.5 text-sm font-sub font-bold text-[#2c2416]">إنشاء صفحة</Link>
          </div>
        )}
        {rows.map((m) => (
          <Link
            key={m.id}
            href={`/memorial/${m.slug}`}
            className="group story-card p-5 transition-all hover:-translate-y-1 hover:shadow-[0_26px_60px_-18px_rgba(72,48,24,0.5)]"
          >
            <div className="flex items-center gap-3">
              <span className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-[#d6a84f]/60 bg-gradient-to-b from-[#fdf6ea] to-[#eddcbc] text-2xl font-display font-extrabold text-[#765238]">
                {m.profileImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={m.profileImage} alt="" className="h-full w-full object-cover" />
                ) : (
                  m.fullName.charAt(0)
                )}
              </span>
              <div className="min-w-0">
                <h2 className="truncate font-display font-extrabold text-lg text-[#3a2c1c] dark:text-[#f6ebdd]">{m.fullName}</h2>
                <p className="text-xs text-[#8a6a4a]">{m.birthDate ? new Date(m.birthDate).getFullYear() : "—"} · {m.deathDate ? new Date(m.deathDate).getFullYear() : "—"}</p>
              </div>
            </div>
            {m.shortBio ? <p className="mt-3 line-clamp-2 text-sm leading-7 text-[#6b4b2e]">{m.shortBio}</p> : null}
            <div className="mt-3 flex items-center justify-between border-t border-[#ead9bd] pt-3 text-xs text-[#8a6a4a]">
              <span className="font-sub font-bold">صفحة تذكارية</span>
              <span className="inline-flex items-center gap-1 font-num font-bold"><Eye className="h-3.5 w-3.5" /> {m.views}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
