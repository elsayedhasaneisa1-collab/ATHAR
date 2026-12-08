import type { Metadata } from "next";
import { db } from "@/db";
import { settings } from "@/db/schema";
import { eq } from "drizzle-orm";
import { AdminShell } from "@/components/admin-shell";
import { MetadataCard } from "@/components/metadata-card";

export const metadata: Metadata = { title: "Open Graph & Social Preview", robots: { index: false, follow: false } };

export const dynamic = "force-dynamic";

export default async function AdminOgPage() {
  const rows = await db.select().from(settings).where(eq(settings.key, "og_default_title")).limit(1);
  const defaultTitle = rows[0]?.value ?? "ATHAR — أَثَر | لأن بعض الآثار لا تغيب";
  const descr = await db.select().from(settings).where(eq(settings.key, "og_default_description")).limit(1);
  const defaultDescription = descr[0]?.value ?? "مساحة تحفظ سيرة من نحب، وتجمع الذكريات التي لا تنتهي.";

  return (
    <AdminShell title="Open Graph & Social Preview">
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="story-card p-6">
          <h2 className="font-sub font-bold text-[#765238]">معاينة بطاقة المشاركة</h2>
          <MetadataCard title={defaultTitle} description={defaultDescription} url="/" accent="#d6a84f" label="الصفحة الرئيسية" />
          <p className="mt-4 text-xs leading-6 text-[#8a6a4a]">
            العنوان الافتراضي: <code className="rounded bg-[#f3e2c6] px-2 py-0.5">{defaultTitle}</code>
          </p>
          <p className="mt-1 text-xs leading-6 text-[#8a6a4a]">
            الوصف الافتراضي: <code className="rounded bg-[#f3e2c6] px-2 py-0.5">{defaultDescription}</code>
          </p>
        </div>
        <div className="story-card p-6">
          <h2 className="font-sub font-bold text-[#765238]">إرشادات الفهرسة</h2>
          <ul className="mt-3 space-y-2 text-sm text-[#6b4b2e] leading-7">
            <li><span className="font-sub font-bold">Public</span> يُفهرس ويُشارَك بالبطاقة الخاصة به.</li>
            <li><span className="font-sub font-bold">Unlisted</span> غير مدرج، لكن يمكن المشاركة بروابط مباشرة.</li>
            <li><span className="font-sub font-bold">Private</span> لا يُشارَك ولا يُفهرس ولا تُعرض بياناته.</li>
            <li><span className="font-sub font-bold">Admin</span> لاindex ولا مشاركة — مخفي تمامًا.</li>
          </ul>
        </div>
      </div>
    </AdminShell>
  );
}
