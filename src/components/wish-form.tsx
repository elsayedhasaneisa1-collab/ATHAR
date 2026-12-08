"use client";

import { useState } from "react";
import { Send } from "lucide-react";

export function WishForm({ memorialId, authorName }: { memorialId: string; authorName?: string }) {
  const [name, setName] = useState(authorName ?? "");
  const [text, setText] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); setStatus("sending");
    try {
      const res = await fetch("/api/wish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ memorialId, authorName: name, text }),
      });
      const json = await res.json();
      if (!res.ok) { setError(json.error ?? "تعذّر الإرسال"); setStatus("error"); return; }
      setStatus("done");
      setText("");
    } catch {
      setError("تعذّر الوصول للخادم");
      setStatus("error");
    }
  };

  if (status === "done") {
    return (
      <div role="status" className="mt-3 rounded-xl border border-[#d6a84f]/60 bg-[#fdf6ea] p-4 text-center">
        <p className="font-sub font-bold text-[#3a2c1c]">شكراً لك</p>
        <p className="mt-1 text-xs text-[#6b4b2e]">ستظهر رسالتك بعد مراجعة أصحاب الصفحة.</p>
        <button type="button" onClick={() => setStatus("idle")} className="mt-2 text-xs font-bold text-[#765238] underline underline-offset-4">إرسال رسالة أخرى</button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="mt-3 space-y-2">
      <input value={name} onChange={(e) => setName(e.target.value)} required placeholder="اسمك *" className="u-input !py-2.5 !text-sm" />
      <textarea value={text} onChange={(e) => setText(e.target.value)} required rows={3} maxLength={1200} placeholder="اكتب رسالة لطيفة…" className="u-input resize-none !text-sm" />
      {error && <p role="alert" className="text-xs font-sub font-bold text-[#b4553d]">{error}</p>}
      <button type="submit" disabled={status === "sending" || !text.trim()} className="pressable inline-flex items-center gap-2 rounded-xl border-2 border-[#8a6a34] bg-gradient-to-b from-[#e2bb6d] to-[#d6a84f] px-4 py-2 text-sm font-sub font-bold text-[#2c2416] disabled:opacity-50">
        {status === "sending" ? "جارٍ الإرسال…" : "إرسال الرسالة"} <Send className="w-4 h-4" />
      </button>
      <p className="text-[10px] text-[#8a6a4a]">تُراجَع الرسائل علنًا قبل النشر للحفاظ على الخصوصية.</p>
    </form>
  );
}
