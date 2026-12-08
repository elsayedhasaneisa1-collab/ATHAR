"use client";

import Link from "next/link";
import { Check, ArrowLeft } from "lucide-react";
import { formatPrice } from "@/lib/plans";
import { cn } from "@/lib/utils";

interface PlanLite { id: string; name: string; slug: string; tagline: string | null; priceCents: number; currency: string; limits: Record<string, number>; features: string[] }

export function PricingPlans({ plans, isAuthed }: { plans: PlanLite[]; isAuthed: boolean }) {
  return (
    <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-5 gap-5 items-stretch">
      {plans.map((p, i) => {
        const featured = p.slug === "premium";
        return (
          <article key={p.id} className={cn(
            "story-card relative flex flex-col p-6 transition-all hover:-translate-y-1",
            featured && "ring-2 ring-[#d6a84f] scale-[1.02] shadow-[0_24px_70px_-24px_rgba(188,138,53,0.7)]"
          )}>
            {featured && <span className="absolute -top-3 right-5 rounded-full bg-gradient-to-b from-[#e2bb6d] to-[#d6a84f] border-2 border-[#8a6a34] px-3 py-0.5 text-[11px] font-sub font-bold text-[#2c2416]">الأكثر اختيارًا</span>}
            <h2 className="font-display font-extrabold text-xl text-[#3a2c1c] dark:text-[#f6ebdd]">{p.name}</h2>
            <p className="mt-1 text-xs text-[#8a6a4a]">{p.tagline}</p>
            <p className="mt-4 font-num text-3xl font-extrabold text-[#765238]">{formatPrice(p.priceCents, p.currency)}</p>
            <ul className="mt-4 space-y-2 text-sm text-[#4a3626] dark:text-[#d8c4a2]">
              {p.features.slice(0, 6).map((f, j) => (
                <li key={j} className="flex items-start gap-2"><Check className="mt-1 h-4 w-4 shrink-0 text-[#d6a84f]" /><span>{f}</span></li>
              ))}
            </ul>
            <div className="mt-auto pt-5">
              {isAuthed ? (
                <Link href={p.priceCents === 0 ? "/dashboard" : `/pricing/checkout?plan=${p.slug}`}
                  className={cn("pressable w-full inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-sub font-bold transition-all",
                    featured
                      ? "border-2 border-[#8a6a34] bg-gradient-to-b from-[#e2bb6d] to-[#d6a84f] text-[#2c2416]"
                      : "border-2 border-[#c8a477] bg-[#fdf6ea] text-[#765238] hover:border-[#765238]"
                  )}>
                  {p.priceCents === 0 ? "ابدأ مجانًا" : "اختيار"} <ArrowLeft className="h-4 w-4" />
                </Link>
              ) : (
                <Link href={`/register?plan=${p.slug}`} className={cn("pressable w-full inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-sub font-bold transition-all",
                  featured ? "border-2 border-[#8a6a34] bg-gradient-to-b from-[#e2bb6d] to-[#d6a84f] text-[#2c2416]" : "border-2 border-[#c8a477] bg-[#fdf6ea] text-[#765238] hover:border-[#765238]"
                )}>إنشاء حساب</Link>
              )}
              <p className="mt-2 text-center text-[10px] text-[#8a6a4a]">{p.limits.lengthDays ? `${p.limits.lengthDays} يوم · ` : ""}{i + 1 === 1 ? "مجاني" : ""}</p>
            </div>
          </article>
        );
      })}
    </div>
  );
}
