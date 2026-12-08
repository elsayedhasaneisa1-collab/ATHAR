"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, X } from "lucide-react";

interface WishItem { id: string; authorName: string; text: string; approved: boolean; createdAt: string }

export function WishApprovalList({ wishes }: { wishes: WishItem[] }) {
  const router = useRouter();
  const [pending, setPending] = useState<string | null>(null);

  const toggle = async (id: string, approved: boolean) => {
    setPending(id);
    await fetch(`/api/wishes/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ approved }),
    }).catch(() => {});
    setPending(null);
    router.refresh();
  };

  if (wishes.length === 0) {
    return (
      <div className="story-card p-6">
        <h2 className="font-sub font-bold text-[#765238]">الرسائل</h2>
        <p className="mt-2 text-sm text-[#8a6a4a]">لا توجد رسائل بعد.</p>
      </div>
    );
  }

  return (
    <div className="story-card p-6">
      <h2 className="font-sub font-bold text-[#765238]">الرسائل الواردة</h2>
      <ul className="mt-3 space-y-3">
        {wishes.map((w) => (
          <li key={w.id} className="rounded-xl border border-[#e3d2b8] bg-[#fdf6ea] p-3">
            <p className="text-sm leading-7 text-[#4a3626]">{w.text}</p>
            <div className="mt-2 flex items-center justify-between gap-2">
              <span className="text-xs text-[#8a6a4a]">{w.authorName} · {new Date(w.createdAt).toLocaleDateString("ar-SA")}</span>
              {w.approved ? (
                <span className="inline-flex items-center gap-1 text-[10px] font-sub font-bold text-[#354436]"><Check className="h-3.5 w-3.5" /> منشور</span>
              ) : (
                <span className="flex gap-1.5">
                  <button type="button" onClick={() => toggle(w.id, true)} disabled={pending === w.id} aria-label="اعتماد" title="اعتماد"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border-2 border-[#354436]/50 bg-[#354436]/10 text-[#354436] hover:bg-[#354436] hover:text-white">
                    <Check className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={() => toggle(w.id, false)} disabled={pending === w.id} aria-label="رفض" title="رفض"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border-2 border-[#b4553d]/50 bg-[#b4553d]/10 text-[#8a3a24] hover:bg-[#b4553d] hover:text-white">
                    <X className="h-4 w-4" />
                  </button>
                </span>
              )}
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[11px] text-[#8a6a4a]">الرسائل تُراجَع قبل نشرها للحفاظ على الخصوصية.</p>
    </div>
  );
}
