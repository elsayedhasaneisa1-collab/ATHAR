"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Save, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  memorial: {
    id: string;
    fullName: string; preferredName: string; shortBio: string; biography: string; story: string;
    hobbies: string; favoriteQuote: string; achievements: string; memorialPhrase: string;
    privacy: string; template: string; birthDate: string; deathDate: string; traits: string[];
  };
}

export function MemorialManageForm({ memorial }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [form, setForm] = useState(memorial);

  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const save = async () => {
    setLoading(true); setError(""); setMessage("");
    try {
      const res = await fetch(`/api/memorials/${memorial.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: form.fullName, preferredName: form.preferredName, shortBio: form.shortBio,
          biography: form.biography, story: form.story, hobbies: form.hobbies,
          favoriteQuote: form.favoriteQuote, achievements: form.achievements,
          memorialPhrase: form.memorialPhrase, privacy: form.privacy, template: form.template,
          birthDate: form.birthDate || undefined, deathDate: form.deathDate || undefined,
          traits: form.traits,
        }),
      });
      const j = await res.json();
      if (!res.ok) { setError(j.error ?? "تعذّر الحفظ"); setLoading(false); return; }
      setMessage("تم حفظ التغييرات");
      router.refresh();
    } catch { setError("تعذّر الوصول للخادم"); }
    setLoading(false);
  };

  const remove = async () => {
    if (!window.confirm("سيُحذف هذا الأثر نهائيًا ويخرج من الاستكشاف. لا يمكن التراجع عن هذا.")) return;
    const res = await fetch(`/api/memorials/${memorial.id}`, { method: "DELETE" });
    if (res.ok) router.push("/dashboard");
  };

  return (
    <form onSubmit={(e) => { e.preventDefault(); save(); }} className="story-card p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-sub font-bold text-lg text-[#3a2c1c] dark:text-[#f6ebdd]">بيانات الصفحة</h2>
        <button type="button" onClick={() => setOpen((v) => !v)} className="flex items-center gap-1 text-xs font-sub font-bold text-[#765238]" aria-expanded={open}>
          {open ? "إغلاق" : "تعديل"} <ChevronDown className={cn("h-4 w-4 transition-transform", open && "rotate-180")} />
        </button>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <label className="block">
          <span className="block text-xs font-sub font-bold text-[#4a3626] mb-1">الاسم الكامل</span>
          <input value={form.fullName} onChange={(e) => set("fullName", e.target.value)} className="u-input !py-2.5" />
        </label>
        <label className="block">
          <span className="block text-xs font-sub font-bold text-[#4a3626] mb-1">بماذا كان يُعرف</span>
          <input value={form.preferredName} onChange={(e) => set("preferredName", e.target.value)} className="u-input !py-2.5" />
        </label>
        <label className="block">
          <span className="block text-xs font-sub font-bold text-[#4a3626] mb-1">الميلاد</span>
          <input type="date" value={form.birthDate} onChange={(e) => set("birthDate", e.target.value)} className="u-input !py-2.5" />
        </label>
        <label className="block">
          <span className="block text-xs font-sub font-bold text-[#4a3626] mb-1">الوفاة</span>
          <input type="date" value={form.deathDate} onChange={(e) => set("deathDate", e.target.value)} className="u-input !py-2.5" />
        </label>
      </div>

      {open && (
        <div className="space-y-4 border-t border-[#e3d2b8] pt-4">
          <label className="block"><span className="block text-xs font-sub font-bold text-[#4a3626] mb-1">نبذة</span>
            <textarea value={form.shortBio} onChange={(e) => set("shortBio", e.target.value)} rows={2} className="u-input resize-none" /></label>
          <label className="block"><span className="block text-xs font-sub font-bold text-[#4a3626] mb-1">قصة الحياة</span>
            <textarea value={form.biography} onChange={(e) => set("biography", e.target.value)} rows={4} className="u-input resize-y" /></label>
          <label className="block"><span className="block text-xs font-sub font-bold text-[#4a3626] mb-1">أبرز اللحظات</span>
            <textarea value={form.story} onChange={(e) => set("story", e.target.value)} rows={3} className="u-input resize-y" /></label>
          <label className="block"><span className="block text-xs font-sub font-bold text-[#4a3626] mb-1">أبرز الصفات (فاصلة)</span>
            <input value={form.traits.join("، ")} onChange={(e) => setForm((f) => ({ ...f, traits: e.target.value.split(/[،,]/).map((t) => t.trim()).filter(Boolean).slice(0, 12) }))} className="u-input" /></label>
          <label className="block"><span className="block text-xs font-sub font-bold text-[#4a3626] mb-1">الأشياء التي كان يحبها</span>
            <input value={form.hobbies} onChange={(e) => set("hobbies", e.target.value)} className="u-input" /></label>
          <label className="block"><span className="block text-xs font-sub font-bold text-[#4a3626] mb-1">إنجازات</span>
            <textarea value={form.achievements} onChange={(e) => set("achievements", e.target.value)} rows={3} className="u-input resize-y" /></label>
          <label className="block"><span className="block text-xs font-sub font-bold text-[#4a3626] mb-1">اقتباس</span>
            <input value={form.favoriteQuote} onChange={(e) => set("favoriteQuote", e.target.value)} className="u-input" /></label>
          <label className="block"><span className="block text-xs font-sub font-bold text-[#4a3626] mb-1">عبارة التذكير</span>
            <input value={form.memorialPhrase} onChange={(e) => set("memorialPhrase", e.target.value)} className="u-input" /></label>
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-4 border-t border-[#e3d2b8] pt-4">
        <label className="block">
          <span className="block text-xs font-sub font-bold text-[#4a3626] mb-1">الخصوصية</span>
          <select value={form.privacy} onChange={(e) => set("privacy", e.target.value)} className="u-input">
            <option value="public">عام</option>
            <option value="unlisted">غير مدرج (رابط مباشر)</option>
            <option value="private">خاص (صاحبها فقط)</option>
          </select>
        </label>
        <label className="block">
          <span className="block text-xs font-sub font-bold text-[#4a3626] mb-1">القالب</span>
          <select value={form.template} onChange={(e) => set("template", e.target.value)} className="u-input">
            <option value="sunset">الغروب</option>
            <option value="palm">النخلة</option>
            <option value="book">الكتاب</option>
            <option value="dune">الكثبان</option>
          </select>
        </label>
      </div>

      {error && <p role="alert" className="text-sm font-sub font-bold text-[#b4553d]">{error}</p>}
      {message && <p role="status" className="text-sm font-sub font-bold text-[#354436]">{message}</p>}

      <div className="flex gap-2">
        <button type="submit" disabled={loading} className="pressable inline-flex items-center gap-2 rounded-xl border-2 border-[#8a6a34] bg-gradient-to-b from-[#e2bb6d] to-[#d6a84f] px-5 py-2.5 text-sm font-sub font-bold text-[#2c2416] disabled:opacity-50">
          <Save className="h-4 w-4" /> {loading ? "جارٍ الحفظ…" : "حفظ التغييرات"}
        </button>
        <button type="button" onClick={remove} className="pressable inline-flex items-center gap-2 rounded-xl border-2 border-[#b4553d]/60 bg-[#f6e0d3] px-4 py-2.5 text-sm font-sub font-bold text-[#8a3a24] hover:bg-[#eecdc0]">
          <Trash2 className="h-4 w-4" /> حذف
        </button>
      </div>
    </form>
  );
}
