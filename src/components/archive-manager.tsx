"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, FileArchive, CheckCircle2 } from "lucide-react";

interface ArchiveLite { id: string; title: string; description: string; privacy: string }

export function ArchiveManager({ initialArchives }: { initialArchives: ArchiveLite[] }) {
  const router = useRouter();
  const [archives, setArchives] = useState(initialArchives);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [privacy, setPrivacy] = useState<"public" | "unlisted" | "private">("unlisted");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");

  const create = async () => {
    setError(""); setStatus("sending");
    try {
      const res = await fetch("/api/archives", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, privacy }),
      });
      const j = await res.json();
      if (!res.ok) { setError(j.error ?? "تعذّر الإنشاء"); setStatus("error"); return; }
      setArchives((prev) => [{ id: j.id, title, description, privacy }, ...prev]);
      setTitle(""); setDescription(""); setStatus("done");
      setTimeout(() => setStatus("idle"), 1600);
      router.refresh();
    } catch { setError("تعذّر الوصول للخادم"); setStatus("error"); }
  };

  return (
    <details className="story-card mt-4 p-5">
      <summary className="cursor-pointer font-sub font-bold text-[#765238]">＋ إنشاء أرشيف جديد</summary>
      <div className="mt-4 space-y-3">
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="عنوان الأرشيف *" maxLength={200} className="u-input" />
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} placeholder="وصف (اختياري)" maxLength={500} className="u-input resize-none" />
        <select value={privacy} onChange={(e) => setPrivacy(e.target.value as "public" | "unlisted" | "private")} className="u-input">
          <option value="unlisted">غير مدرج</option>
          <option value="public">عام</option>
          <option value="private">خاص</option>
        </select>
        {error && <p role="alert" className="text-sm font-sub font-bold text-[#b4553d]">{error}</p>}
        <button type="button" onClick={create} disabled={status === "sending" || !title.trim()} className="pressable inline-flex items-center gap-2 rounded-xl border-2 border-[#8a6a34] bg-gradient-to-b from-[#e2bb6d] to-[#d6a84f] px-5 py-2.5 text-sm font-sub font-bold text-[#2c2416] disabled:opacity-50">
          {status === "done" ? <><CheckCircle2 className="h-4 w-4" /> تم الإنشاء</> : status === "sending" ? "جارٍ الإنشاء…" : <><Plus className="h-4 w-4" /> إنشاء الأرشيف</>}
        </button>
        <p className="text-[11px] text-[#8a6a4a]">الأرشيف يخصّ حسابك. المساهمات والمصادر تُراجَع قبل النشر.</p>
      </div>
    </details>
  );
}
