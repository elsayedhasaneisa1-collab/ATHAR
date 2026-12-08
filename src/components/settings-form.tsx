"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Save, Plus, Trash2 } from "lucide-react";

interface Wallet { label: string; number: string }

export function SettingsForm({ wallets: initial }: { wallets: Wallet[] }) {
  const router = useRouter();
  const [wallets, setWallets] = useState<Wallet[]>(initial.length ? initial : [{ label: "", number: "" }]);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const save = async () => {
    setError(""); setSaved(false);
    const filtered = wallets.filter((w) => w.label.trim() && w.number.trim());
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key: "payment_wallets", value: JSON.stringify(filtered) }),
    }).catch(() => null);
    if (!res || !res.ok) { setError("تعذّر الحفظ"); return; }
    setSaved(true); router.refresh();
    setTimeout(() => setSaved(false), 2000);
  };

  const update = (i: number, k: keyof Wallet, v: string) => setWallets((arr) => arr.map((w, j) => (j === i ? { ...w, [k]: v } : w)));
  const remove = (i: number) => setWallets((arr) => arr.filter((_, j) => j !== i));
  const add = () => setWallets((arr) => [...arr, { label: "", number: "" }]);

  return (
    <div className="story-card p-6 max-w-2xl">
      <h2 className="font-sub font-bold text-lg text-[#3a2c1c] dark:text-[#f6ebdd]">محافظ الدفع</h2>
      <p className="mt-1 text-xs text-[#8a6a4a]">المحافظ ستظهر في صفحة إتمام الطلب. أضِف كل محفظة تستخدمها المنصة.</p>
      <div className="mt-4 space-y-3">
        {wallets.map((w, i) => (
          <div key={i} className="flex items-center gap-2">
            <input value={w.label} onChange={(e) => update(i, "label", e.target.value)} placeholder="اسم المحفظة (مثال: فودافون كاش)" className="u-input !py-2.5 !text-sm flex-1" />
            <input value={w.number} onChange={(e) => update(i, "number", e.target.value)} placeholder="رقم الحساب" className="u-input !py-2.5 !text-sm flex-1" dir="ltr" />
            <button type="button" onClick={() => remove(i)} aria-label="حذف" className="inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#b4553d]/40 bg-[#b4553d]/10 text-[#8a3a24] hover:bg-[#b4553d] hover:text-white"><Trash2 className="h-4 w-4" /></button>
          </div>
        ))}
      </div>
      <button type="button" onClick={add} className="pressable mt-3 inline-flex items-center gap-1.5 rounded-xl border-2 border-[#d9c3a0] bg-[#fdf6ea] px-3 py-2 text-xs font-sub font-bold text-[#765238] hover:border-[#765238]">
        <Plus className="h-4 w-4" /> إضافة محفظة
      </button>
      {error && <p role="alert" className="mt-3 text-sm font-sub font-bold text-[#b4553d]">{error}</p>}
      <button type="button" onClick={save} className="pressable mt-4 inline-flex items-center gap-2 rounded-xl border-2 border-[#8a6a34] bg-gradient-to-b from-[#e2bb6d] to-[#d6a84f] px-5 py-2.5 text-sm font-sub font-bold text-[#2c2416]">
        <Save className="h-4 w-4" /> {saved ? "تم الحفظ" : "حفظ الإعدادات"}
      </button>
    </div>
  );
}
