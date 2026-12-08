"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Props { name: string; email: string }

export function ProfileForm({ name, email }: Props) {
  const router = useRouter();
  const [value, setValue] = useState(name);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const save = async () => {
    setLoading(true); setError(""); setMessage("");
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: value }),
      });
      const j = await res.json();
      if (!res.ok) { setError(j.error ?? "تعذّر الحفظ"); setLoading(false); return; }
      setMessage("تم حفظ بياناتك");
      router.refresh();
    } catch { setError("تعذّر الوصول للخادم"); }
    setLoading(false);
  };

  return (
    <div className="story-card p-6 space-y-4">
      <label className="block">
        <span className="mb-1.5 block text-sm font-sub font-bold text-[#4a3626]">الاسم</span>
        <input value={value} onChange={(e) => setValue(e.target.value)} className="u-input" />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-sub font-bold text-[#4a3626]">البريد الإلكتروني</span>
        <input value={email} disabled className="u-input opacity-60" />
      </label>
      {error && <p role="alert" className="text-sm font-sub font-bold text-[#b4553d]">{error}</p>}
      {message && <p role="status" className="text-sm font-sub font-bold text-[#354436]">{message}</p>}
      <button type="button" onClick={save} disabled={loading || value.trim().length < 2} className="pressable inline-flex items-center gap-2 rounded-xl border-2 border-[#8a6a34] bg-gradient-to-b from-[#e2bb6d] to-[#d6a84f] px-5 py-2.5 text-sm font-sub font-bold text-[#2c2416] disabled:opacity-50">
        {loading ? "جارٍ الحفظ…" : "حفظ"}
      </button>
    </div>
  );
}
