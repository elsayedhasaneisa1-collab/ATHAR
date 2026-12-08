import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { getPlanBySlug, formatPrice } from "@/lib/plans";
import { db } from "@/db";
import { settings } from "@/db/schema";
import { eq } from "drizzle-orm";
import { CheckCircle2 } from "lucide-react";
import { CheckoutForm } from "@/components/checkout-form";

export const metadata: Metadata = { title: "إتمام الطلب", robots: { index: false, follow: false } };

export const dynamic = "force-dynamic";

export default async function CheckoutPage({ searchParams }: { searchParams: Promise<{ plan?: string }> }) {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  const { plan: slug } = await searchParams;
  const plan = slug ? await getPlanBySlug(slug) : null;
  if (!plan || plan.priceCents === 0) redirect("/pricing");

  const [walletRow] = await db.select().from(settings).where(eq(settings.key, "payment_wallets")).limit(1);
  let wallets: Array<{ label: string; number: string }> = [];
  try { wallets = walletRow ? JSON.parse(walletRow.value) : []; } catch { wallets = []; }
  if (wallets.length === 0) {
    wallets = [
      { label: "فودافون كاش", number: "أضف رقم المحفظة من الإدارة" },
      { label: "اتصالات كاش", number: "أضف رقم المحفظة من الإدارة" },
    ];
  }

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-14">
      <div className="text-center">
        <p className="text-xs font-sub font-bold tracking-[0.3em] text-[#b96f49]">إتمام الطلب</p>
        <h1 className="mt-3 font-display font-extrabold text-3xl sm:text-4xl text-[#3a2c1c] dark:text-[#f6ebdd]">{plan.name} — {formatPrice(plan.priceCents, plan.currency)}</h1>
        <p className="mt-3 text-sm leading-7 text-[#6b4b2e] dark:text-[#c4b091]">حوّل المبلغ إلى أحد المحافظ، ثم ارفع الإيصال. لن يُفعَّل الاشتراك إلا بعد اعتماد الإدارة.</p>
      </div>

      <div className="mt-8 grid sm:grid-cols-2 gap-4">
        {wallets.map((w) => (
          <div key={w.label} className="story-card p-5 text-center">
            <p className="text-xs font-sub font-bold text-[#b96f49]">{w.label}</p>
            <p className="mt-2 font-num text-xl font-extrabold tracking-wide text-[#3a2c1c]">{w.number}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 rounded-2xl border border-[#d9c3a0] bg-[#fdf6ea] p-5">
        <CheckCircle2 className="h-6 w-6 text-[#354436]" />
        <p className="mt-2 text-sm leading-7 text-[#6b4b2e] dark:text-[#c4b091]">
          <span className="font-sub font-bold">خطوات تفعيل الباقة:</span> رفع الإيصال → يراجعه المشرف → يُفعَّل الاشتراك تلقائيًا ويُرسَل إشعارك. لن يُتفعَّل طلب قبل الموافقة.
        </p>
      </div>

      <CheckoutForm planSlug={plan.slug} planName={plan.name} priceCents={plan.priceCents} currency={plan.currency} />
    </div>
  );
}
