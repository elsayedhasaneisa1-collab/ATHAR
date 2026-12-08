import { notFound } from "next/navigation";
import { eq, and, isNull, asc } from "drizzle-orm";
import { db } from "@/db";
import { memorials, photos, memories, timelineEvents, familyMembers, wishes } from "@/db/schema";
import { getSessionUser } from "@/lib/auth";
import { formatYear, formatDate, baseUrl, absUrl } from "@/lib/utils";
import { QRSection } from "@/components/qr-section";
import { ShareBar } from "@/components/share-bar";
import { WishForm } from "@/components/wish-form";
import { DesertScene } from "@/components/desert-scene";
import type { Metadata } from "next";

const TEMPLATES: Record<string, { accent: string; name: string }> = {
  sunset: { accent: "#d6a84f", name: "الغروب" },
  palm: { accent: "#354436", name: "النخلة" },
  book: { accent: "#b96f49", name: "الكتاب" },
  dune: { accent: "#c8a477", name: "الكثبان" },
};

export const dynamic = "force-dynamic";

async function load(slug: string) {
  const [row] = await db.select().from(memorials).where(and(eq(memorials.slug, slug), isNull(memorials.deletedAt))).limit(1);
  return row ?? null;
}

async function loadChildren(memorialId: string, isOwner: boolean) {
  const [photoRows, memoryRows, timelineRows, familyRows, wishRows] = await Promise.all([
    db.select().from(photos).where(eq(photos.memorialId, memorialId)).orderBy(photos.sortOrder),
    db.select().from(memories).where(eq(memories.memorialId, memorialId)).orderBy(memories.sortOrder),
    db.select().from(timelineEvents).where(eq(timelineEvents.memorialId, memorialId)).orderBy(timelineEvents.sortOrder),
    db.select().from(familyMembers).where(eq(familyMembers.memorialId, memorialId)).orderBy(familyMembers.generation),
    db
      .select()
      .from(wishes)
      .where(and(eq(wishes.memorialId, memorialId), eq(wishes.approved, true)))
      .orderBy(asc(wishes.createdAt)),
  ]);
  return { photoRows, memoryRows, timelineRows, familyRows, wishRows: isOwner || false ? wishRows : wishRows };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const row = await load(slug);
  if (!row) return { title: "صفحة غير موجودة", robots: { index: false, follow: false } };
  const isPublic = row.privacy === "public";
  const title = row.customOgTitle?.trim() || row.fullName;
  const description =
    row.customOgDescription?.trim() ||
    row.shortBio ||
    `صفحة تذكارية خاصة ${row.fullName} على أَثَر — لأن بعض الآثار لا تغيب.`;
  return {
    title,
    description,
    alternates: { canonical: `/memorial/${row.slug}` },
    robots: row.privacy === "private" ? { index: false, follow: false } : row.privacy === "public" ? { index: true, follow: true } : { index: false, follow: false },
    openGraph: {
      type: "article",
      title,
      description,
      url: `/memorial/${row.slug}`,
      siteName: "ATHAR — أَثَر",
      locale: "ar_SA",
      ...(isPublic ? { images: undefined } : {}),
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function MemorialPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const row = await load(slug);
  if (!row) notFound();

  const session = await getSessionUser();
  const isOwner = session?.id === row.ownerId || session?.role === "admin" || session?.role === "superadmin";
  if (row.privacy === "private" && !isOwner) notFound();

  // views (public-facing views only)
  if (!isOwner && row.privacy === "public") {
    db.update(memorials).set({ views: row.views + 1 }).where(eq(memorials.id, row.id)).catch(() => {});
  }

  const sectionPrivacy = (row.sectionPrivacy ?? {}) as Record<string, string>;
  const sectionVisible = (key: string) => {
    if (isOwner) return true;
    const p = sectionPrivacy[key];
    if (!p) return row.privacy !== "private"; // follow memorial privacy
    if (p === "private") return false;
    return true;
  };

  const { photoRows, memoryRows, timelineRows, familyRows, wishRows } = await loadChildren(row.id, isOwner);
  const template = TEMPLATES[row.template] ?? TEMPLATES.sunset;
  const url = `/memorial/${row.slug}`;
  const absoluteUrl = absUrl(url);

  // filter living members for non-owners
  const familyForPublic = isOwner ? familyRows : familyRows.filter((m) => !m.isLiving);
  const publicPhotos = photoRows.filter((p) => p.isPublic || isOwner);
  const year = (d?: string | null) => (d ? formatYear(d) : "—");

  return (
    <article className="relative">
      {/* cover */}
      <header className="relative overflow-hidden border-b border-[#e3d2b8] dark:border-[#3a3128]">
        {row.coverImage ? (
          <div className="relative h-64 sm:h-80">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={row.coverImage} alt="" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#241c12]/75 via-[#241c12]/15 to-transparent" />
          </div>
        ) : (
          <div className="relative h-56 sm:h-72">
            <DesertScene className="absolute inset-0" />
          </div>
        )}
        <div className="absolute bottom-0 inset-x-0">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row items-center sm:items-end gap-4 -mb-14">
              <div className="relative shrink-0">
                <div
                  className="h-28 w-28 sm:h-36 sm:w-36 rounded-[2rem] border-4 bg-[#fdf6ea] p-2 shadow-[0_18px_44px_-16px_rgba(44,32,20,0.7)]"
                  style={{ borderColor: template.accent }}
                >
                  {row.profileImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={row.profileImage} alt={`صورة ${row.fullName}`} className="h-full w-full rounded-[1.4rem] object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center rounded-[1.4rem] bg-gradient-to-b from-[#f3e6d0] to-[#e8d3ae]">
                      <span className="font-display text-4xl font-extrabold text-[#765238]">{row.fullName.charAt(0)}</span>
                    </div>
                  )}
                </div>
              </div>
              <div className="pt-16 sm:pt-20 text-center sm:text-right pb-6 min-w-0">
                <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-[#fdf6ea] drop-shadow-[0_2px_10px_rgba(44,32,20,0.6)]">
                  {row.fullName}
                </h1>
                {row.preferredName ? (
                  <p className="mt-1 text-sm font-sub text-[#f3e6d0]/90">بماذا كان يُعرف: {row.preferredName}</p>
                ) : null}
                <p className="mt-2 font-num text-sm sm:text-base text-[#f6ebdd]">
                  <span>{row.birthDate ? formatDate(row.birthDate) : "—"}</span>
                  <span className="mx-2 text-[#d6a84f]">·</span>
                  <span>{row.deathDate ? formatDate(row.deathDate) : "—"}</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* content */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-20">
        <div className="grid lg:grid-cols-[1fr_320px] gap-8">
          <div className="space-y-10 min-w-0">
            {/* نبذة */}
            {row.shortBio && (
              <section className="story-card p-8">
                <h2 className="font-sub font-bold text-lg text-[#765238]">نبذة</h2>
                <p className="mt-3 text-lg leading-9 text-[#3a2c1c]">{row.shortBio}</p>
              </section>
            )}

            {/* قصة الحياة */}
            {row.biography && (
              <section>
                <h2 className="flex items-center gap-2 font-sub font-bold text-2xl text-[#3a2c1c] dark:text-[#f6ebdd]">
                  <span className="h-6 w-1 rounded-full bg-gradient-to-b from-[#d6a84f] to-[#b96f49]" />
                  قصة الحياة
                </h2>
                <div className="mt-4 text-base leading-9 text-[#4a3626] dark:text-[#d8c4a2] whitespace-pre-line">{row.biography}</div>
              </section>
            )}
            {row.story && (
              <section className="rounded-2xl border border-[#d6a84f]/50 bg-gradient-to-b from-[#fdf6ea] to-[#f3e2c6] p-6">
                <h3 className="font-sub font-bold text-[#765238]">أبرز اللحظات</h3>
                <p className="mt-2 leading-8 text-[#4a3626]">{row.story}</p>
              </section>
            )}

            {/* صفات */}
            {row.traits && row.traits.length > 0 && (
              <section>
                <h3 className="font-sub font-bold text-lg text-[#3a2c1c] dark:text-[#f6ebdd]">أبرز الصفات</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {row.traits.map((t, i) => (
                    <span key={i} className="rounded-full border border-[#d6a84f]/60 bg-[#f3e2c6] px-4 py-1.5 text-sm font-sub font-bold text-[#765238]">{t}</span>
                  ))}
                </div>
              </section>
            )}

            {/* الصور */}
            {sectionVisible("gallery") && publicPhotos.length > 0 && (
              <section>
                <h2 className="flex items-center gap-2 font-sub font-bold text-2xl text-[#3a2c1c] dark:text-[#f6ebdd]">
                  <span className="h-6 w-1 rounded-full bg-gradient-to-b from-[#d6a84f] to-[#b96f49]" />
                  معرض الصور
                </h2>
                <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {publicPhotos.map((p) => (
                    <figure key={p.id} className="group overflow-hidden rounded-2xl border border-[#d9c3a0] bg-[#fdf6ea]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.url} alt={p.caption ?? "صورة"} loading="lazy" className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                      {p.caption ? <figcaption className="px-3 py-2 text-xs text-[#6b4b2e]">{p.caption}</figcaption> : null}
                    </figure>
                  ))}
                </div>
              </section>
            )}

            {/* ذكريات */}
            {sectionVisible("memories") && memoryRows.length > 0 && (
              <section>
                <h2 className="flex items-center gap-2 font-sub font-bold text-2xl text-[#3a2c1c] dark:text-[#f6ebdd]">
                  <span className="h-6 w-1 rounded-full bg-gradient-to-b from-[#d6a84f] to-[#b96f49]" />
                  ذكريات مكتوبة
                </h2>
                <ul className="mt-4 space-y-3">
                  {memoryRows.map((m) => (
                    <li key={m.id} className="rounded-2xl border border-[#e3d2b8] bg-[#fdf6ea] p-4 text-sm leading-7 text-[#4a3626] dark:border-[#3a3128] dark:bg-[#2a241b] dark:text-[#d8c4a2]">
                      <p>{m.text}</p>
                      <p className="mt-1 text-xs text-[#8a6a4a]">— {m.authorName ?? "عائلة"}</p>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* timeline */}
            {sectionVisible("timeline") && timelineRows.length > 0 && (
              <section>
                <h2 className="flex items-center gap-2 font-sub font-bold text-2xl text-[#3a2c1c] dark:text-[#f6ebdd]">
                  <span className="h-6 w-1 rounded-full bg-gradient-to-b from-[#d6a84f] to-[#b96f49]" />
                  مسار الحياة
                </h2>
                <ol className="relative mt-4 space-y-5 border-r-2 border-dashed border-[#d9c3a0] pr-6 mr-2">
                  {timelineRows.map((e) => (
                    <li key={e.id} className="relative">
                      <span className="absolute -right-[30px] top-1 h-4 w-4 rounded-full border-2 border-[#d6a84f] bg-[#fdf6ea]" />
                      <p className="font-num text-sm font-bold text-[#765238]">{e.year}</p>
                      <p className="font-sub font-bold text-[#3a2c1c] dark:text-[#f6ebdd]">{e.title}</p>
                      {e.text ? <p className="mt-1 text-sm leading-7 text-[#6b4b2e]">{e.text}</p> : null}
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {/* أقوال */}
            {row.favoriteQuote && (
              <blockquote className="relative rounded-2xl bg-gradient-to-b from-[#fdf6ea] to-[#f3e2c6] border border-[#d6a84f]/50 p-6">
                <span className="absolute -top-3 right-6 bg-[#d6a84f] px-3 py-0.5 rounded-full font-sub text-xs font-bold text-[#2c2416]">اقتباس</span>
                <p className="text-lg font-sub leading-9 text-[#3a2c1c]">{row.favoriteQuote}</p>
              </blockquote>
            )}

            {/* إنجازات */}
            {row.achievements && (
              <section className="rounded-2xl border border-[#d9c3a0] bg-[#fdf6ea] p-6">
                <h3 className="font-sub font-bold text-[#765238]">أبرز الإنجازات</h3>
                <p className="mt-2 leading-8 text-[#4a3626] whitespace-pre-line">{row.achievements}</p>
              </section>
            )}

            {/* شجرة العائلة */}
            {sectionVisible("family") && familyForPublic.length > 0 && (
              <section>
                <h2 className="flex items-center gap-2 font-sub font-bold text-2xl text-[#3a2c1c] dark:text-[#f6ebdd]">
                  <span className="h-6 w-1 rounded-full bg-gradient-to-b from-[#d6a84f] to-[#b96f49]" />
                  شجرة العائلة
                </h2>
                <ul className="mt-4 grid sm:grid-cols-2 gap-2">
                  {familyForPublic.map((m) => (
                    <li key={m.id} className="flex items-center gap-3 rounded-xl border border-[#e3d2b8] bg-[#fdf6ea] px-4 py-3 dark:border-[#3a3128] dark:bg-[#2a241b]">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-b from-[#d6a84f] to-[#765238] text-[#fdf6ea] font-sub font-bold">{m.name.charAt(0)}</span>
                      <div className="min-w-0">
                        <p className="font-sub font-bold text-[#3a2c1c] dark:text-[#f6ebdd] truncate">{m.name}</p>
                        <p className="text-xs text-[#8a6a4a]">{m.relationship ?? "—"} · جيل {m.generation}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* الرسائل */}
            {sectionVisible("wishes") && wishRows.length > 0 && (
              <section>
                <h2 className="flex items-center gap-2 font-sub font-bold text-2xl text-[#3a2c1c] dark:text-[#f6ebdd]">
                  <span className="h-6 w-1 rounded-full bg-gradient-to-b from-[#d6a84f] to-[#b96f49]" />
                  دفتر الرسائل
                </h2>
                <ul className="mt-4 space-y-3">
                  {wishRows.map((w) => (
                    <li key={w.id} className="rounded-2xl border border-[#e3d2b8] bg-[#fdf6ea] p-4 dark:border-[#3a3128] dark:bg-[#2a241b]">
                      <p className="leading-8 text-[#4a3626] dark:text-[#d8c4a2]">{w.text}</p>
                      <p className="mt-1.5 text-xs text-[#8a6a4a]">— {w.authorName}</p>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          {/* sidebar */}
          <aside className="space-y-6 lg:sticky lg:top-24 self-start">
            <div className="story-card p-6">
              <h3 className="font-sub font-bold text-[#765238]">مشاركة</h3>
              <ShareBar title={row.fullName} text={row.shortBio ?? `صفحة تذكارية خاصة ${row.fullName}`} url={absoluteUrl} />
            </div>

            <QRSection url={absoluteUrl} label={row.fullName} />

            <div className="story-card p-6">
              <h3 className="font-sub font-bold text-[#765238]">اترك رسالة</h3>
              <WishForm memorialId={row.id} authorName={session?.name ?? ""} />
            </div>

            <div className="story-card p-6">
              <h3 className="font-sub font-bold text-[#765238]">بيانات الصفحة</h3>
              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between gap-3"><dt className="text-[#8a6a4a]">القالب</dt><dd className="font-sub font-bold text-[#3a2c1c]">{template.name}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-[#8a6a4a]">الخصوصية</dt><dd className="font-sub font-bold text-[#3a2c1c]">{row.privacy === "public" ? "عام" : row.privacy === "unlisted" ? "غير مدرج" : "خاص"}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-[#8a6a4a]">المشاهدات</dt><dd className="font-sub font-bold font-num text-[#3a2c1c]">{row.views}</dd></div>
              </dl>
            </div>
          </aside>
        </div>

        {/* footer note */}
        <p className="mt-12 text-center font-en-title text-[10px] tracking-[0.4em] text-[#a68a68]">ATHAR — أَثَر · لأن بعض الآثار لا تغيب</p>
      </div>
    </article>
  );
}
