"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, X, Clock } from "lucide-react";

export function PaymentActions({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  const act = async (status: "approved" | "rejected") => {
    setPending(true);
    await fetch(`/api/admin/payments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    }).catch(() => {});
    setPending(false);
    router.refresh();
  };

  if (status === "approved" || status === "rejected") {
    return (
      <span className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1.5 text-xs font-sub font-bold ${status === "approved" ? "border-[#354436]/50 bg-[#354436]/10 text-[#354436]" : "border-[#b4553d]/50 bg-[#b4553d]/10 text-[#8a3a24]"}`}>
        {status === "approved" ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
        {status === "approved" ? "مقبول" : "مرفوض"}
      </span>
    );
  }

  return (
    <span className="flex items-center gap-2">
      <span className="inline-flex items-center gap-1 text-xs text-[#8a6a4a]"><Clock className="h-4 w-4" /> قيد المراجعة</span>
      <button type="button" onClick={() => act("approved")} disabled={pending} aria-label="اعتماد" title="اعتماد — سيتم تفعيل الاشتراك"
        className="pressable inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#354436]/60 bg-[#354436]/10 text-[#354436] transition-all hover:bg-[#354436] hover:text-white disabled:opacity-50">
        <Check className="h-4 w-4" />
      </button>
      <button type="button" onClick={() => act("rejected")} disabled={pending} aria-label="رفض" title="رفض وتأكيد الإشعار"
        className="pressable inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#b4553d]/60 bg-[#b4553d]/10 text-[#8a3a24] transition-all hover:bg-[#b4553d] hover:text-white disabled:opacity-50">
        <X className="h-4 w-4" />
      </button>
    </span>
  );
}
