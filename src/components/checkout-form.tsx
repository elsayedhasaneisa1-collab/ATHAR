"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Upload, CheckCircle2 } from "lucide-react";

interface Props { planSlug: string; planName: string; priceCents: number; currency: string }

export function CheckoutForm({ planSlug, planName, priceCents, currency }: Props) {
  const router = useRouter();
  const [receipt, setReceipt] = useState<File | null>(null);
  const [note, setNote] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); setStatus("sending");
    try {
      const fd = new FormData();
      fd.append("planSlug", planSlug);
      fd.append("note", note);
      if (receipt) fd.append("receipt", receipt);
      const res = await fetch("/api/payments", { method: "POST", body: fd });
      const j = await res.json();
      if (!res.ok) { setError(j.error ?? "تعذّر رفع الإيصال"); setStatus("error"); return; }
      setStatus("done");
      setTimeout(() => { router.push("/dashboard/subscription"); router.refresh(); }, 1400);
    } catch { setError("تعذّر الوصول للخادم"); setStatus("error"); }
  };

  if (status === "done") {
    return (
      <div role="status" className="mt-6 rounded-2xl border border-[#d6a84f]/60 bg-[#fdf6ea] p-6 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-[#354436]" />
        <p className="mt-3 font-sub font-bold text-[#3a2c1c] dark:text-[#f6ebdd]">تم رفع الإيصال</p>
        <p className="mt-1 text-xs text-[#6b4b2e]">سيُراجع المشرف الطلب فورًا — لن يُفعَّل الاشتراك قبل الموافقة.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="mt-6 story-card p-6 space-y-4">
      <h2 className="font-sub font-bold text-lg text-[#3a2c1c] dark:text-[#f6ebdd]">أرسل طلبك على {planName}</h2>
      <p className="text-xs text-[#8a6a4a]">{currency === "SAR" ? "ر.س" : currency}</p>
      <label className="block">
        <span className="mb-1.5 block text-xs font-sub font-bold text-[#4a3626]">إيصال التحويل (صورة)</span>
        <label className="flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-dashed border-[#c8a477] bg-[#fdf6ea] px-4 py-5 text-sm text-[#6b4b2e] hover:border-[#765238] transition-colors">
          <Upload className="h-5 w-5 text-[#b96f49]" />
          <span>{receipt ? receipt.name : "اختر صورة إيصال…"}</span>
          <input type="file" accept="image/*" className="hidden" onChange={(e) => setReceipt(e.target.files?.[0] ?? null)} />
        </label>
      </label>
      <label className="block">
        <span className="mb-1.5 block text-xs font-sub font-bold text-[#4a3626]">ملاحظة (اختياري)</span>
        <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="مثلًا: محاوري: رقم الحوالة" maxLength={400} className="u-input" />
      </label>
      {error && <p role="alert" className="text-sm font-sub font-bold text-[#b4553d]">{error}</p>}
      <button type="submit" disabled={status === "sending"} className="pressable w-full inline-flex items-center justify-center gap-2 rounded-xl border-2 border-[#8a6a34] bg-gradient-to-b from-[#e2bb6d] to-[#d6a84f] px-5 py-3 text-sm font-sub font-bold text-[#2c2416] disabled:opacity-50">
        {status === "sending" ? "جارٍ الرفع…" : "أرسل الطلب للمراجعة"}
      </button>
    </form>
  );
}
