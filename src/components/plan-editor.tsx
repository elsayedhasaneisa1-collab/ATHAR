"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";

interface Props { id: string; slug: string; name: string; tagline: string; priceCents: number; isActive: boolean }

export function PlanEditor({ id, slug, name, tagline, priceCents, isActive }: Props) {
  const router = useRouter();
  const [price, setPrice] = useState(Math.round(priceCents / 100));
  const [active, setActive] = useState(isActive);
  const [saved, setSaved] = useState(false);
  const [dirty, setDirty] = useState(false);

  const save = async () => {
    const res = await fetch(`/api/admin/plans/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ priceCents: Math.round(price * 100), isActive: active }),
    }).catch(() => null);
    if (res?.ok) { setSaved(true); setDirty(false); router.refresh(); setTimeout(() => setSaved(false), 1800); }
  };

  return (
    <div className="mt-4 border-t border-[#ead9bd] pt-3">
      <label className="block">
        <span className="mb-1 block text-[11px] font-sub font-bold text-[#4a3626]">السعر بالريال</span>
        <input type="number" min={0} value={price} onChange={(e) => { setPrice(Number(e.target.value)); setDirty(true); }} className="u-input !py-2 !text-sm" />
      </label>
      <div className="mt-2 flex items-center gap-2">
        <label className="flex items-center gap-2 text-xs font-sub font-bold text-[#4a3626]">
          <input type="checkbox" checked={active} onChange={(e) => { setActive(e.target.checked); setDirty(true); }} className="h-4 w-4 accent-[#d6a84f]" /> محفّلة
        </label>
        <button type="button" onClick={save} disabled={!dirty} className="pressable ml-auto inline-flex items-center gap-1.5 rounded-lg border border-[#8a6a34] bg-gradient-to-b from-[#e2bb6d] to-[#d6a84f] px-3 py-1.5 text-xs font-sub font-bold text-[#2c2416] disabled:opacity-40">
          <Save className="h-3.5 w-3.5" /> {saved ? "تم الحفظ" : "حفظ"}
        </button>
      </div>
    </div>
  );
}
