"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft, ArrowRight, Check, ChevronDown, Crown, Heart, Image as ImageIcon, Feather,
  Users, Palette, ShieldCheck, FileCheck2, Rocket, Sparkles, Trash2, Plus,
} from "lucide-react";
import { cn } from "@/lib/utils";

type Gender = "male" | "female" | null;
type Privacy = "public" | "unlisted" | "private";
type Template = "sunset" | "palm" | "book" | "dune";

interface WizardData {
  gender: Gender;
  fullName: string;
  preferredName: string;
  birthDate: string;
  deathDate: string;
  shortBio: string;
  biography: string;
  story: string;
  traits: string[];
  hobbies: string;
  favoriteQuote: string;
  achievements: string;
  memorialPhrase: string;
  template: Template;
  privacy: Privacy;
  draftId: string | null;
}

const TEMPLATE_OPTIONS: { id: Template; label: string; desc: string; accent: string }[] = [
  { id: "sunset", label: "الغروب", desc: "خلفية صحراوية دافئة (افتراضي)", accent: "#d6a84f" },
  { id: "palm", label: "النخلة", desc: "ألوان نباتية هادئة", accent: "#354436" },
  { id: "book", label: "الكتاب", desc: "ورقية مرسومة بأسلوب حكايات", accent: "#b96f49" },
  { id: "dune", label: "الكثبان", desc: "ظلال الكثبان الشرقية", accent: "#c8a477" },
];

const STEPS = [
  { n: 1, title: "الجنس", icon: Heart },
  { n: 2, title: "بيانات أساسية", icon: FileCheck2 },
  { n: 3, title: "قصة الحياة", icon: Feather },
  { n: 4, title: "الصور والذكريات", icon: ImageIcon },
  { n: 5, title: "بيانات العائلة", icon: Users },
  { n: 6, title: "القالب", icon: Palette },
  { n: 7, title: "الخصوصية", icon: ShieldCheck },
  { n: 8, title: "المراجعة", icon: FileCheck2 },
  { n: 9, title: "الإنشاء", icon: Rocket },
];

function q(gender: Gender, male: string, female: string): string {
  return gender === "female" ? female : male;
}

const STORAGE_KEY = "athar-wizard-v1";

function loadDraft(): { data: Partial<WizardData>; step: number } | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<WizardData> & { step?: number };
    return { data: parsed, step: parsed.step ?? 1 };
  } catch { return null; }
}
function saveDraft(d: WizardData, step: number) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...d, step })); } catch {}
}

export default function CreatePage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [data, setData] = useState<WizardData>({
    gender: null, fullName: "", preferredName: "", birthDate: "", deathDate: "",
    shortBio: "", biography: "", story: "", traits: [], hobbies: "", favoriteQuote: "",
    achievements: "", memorialPhrase: "", template: "sunset", privacy: "public", draftId: null,
  });
  const [step, setStep] = useState(1);
  const [traitInput, setTraitInput] = useState("");
  const [familyName, setFamilyName] = useState("");
  const [familyGender, setFamilyGender] = useState<"male" | "female">("male");
  const [familyRelation, setFamilyRelation] = useState("");
  const [familyGen, setFamilyGen] = useState(1);
  const [familyLiving, setFamilyLiving] = useState(true);
  const [familyRows, setFamilyRows] = useState<{ name: string; gender: string; relationship: string; generation: number; isLiving: boolean }[]>([]);
  const [photoFiles, setPhotoFiles] = useState<File[]>([]);
  const [profileFile, setProfileFile] = useState<File | null>(null);
  const [photoError, setPhotoError] = useState("");
  const [memories, setMemories] = useState<string[]>([]);
  const [memoryInput, setMemoryInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [familyRowError, setFamilyRowError] = useState("");

  useEffect(() => {
    const saved = loadDraft();
    if (saved) {
      setData((d) => ({ ...d, ...saved.data, draftId: saved.data.draftId ?? null }));
      setStep(Math.min(9, Math.max(1, saved.step)));
    }
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    saveDraft(data, step);
  }, [data, step, mounted]);

  const set = <K extends keyof WizardData>(k: K, v: WizardData[K]) => setData((d) => ({ ...d, [k]: v }));

  // ── server-side autosave: create draft then PATCH on each step ─────────────
  const ensureDraft = async (): Promise<string | null> => {
    if (data.draftId) return data.draftId;
    const res = await fetch("/api/memorials", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        gender: data.gender,
        fullName: data.fullName,
        preferredName: data.preferredName,
        birthDate: data.birthDate || undefined,
        deathDate: data.deathDate || undefined,
        shortBio: data.shortBio || undefined,
        biography: data.biography || undefined,
        story: data.story || undefined,
        traits: data.traits,
        hobbies: data.hobbies || undefined,
        favoriteQuote: data.favoriteQuote || undefined,
        achievements: data.achievements || undefined,
        memorialPhrase: data.memorialPhrase || undefined,
        template: data.template,
        privacy: data.privacy,
      }),
    });
    if (res.status === 401) { router.push("/login"); return null; }
    const json = await res.json();
    if (!res.ok) { setError(json.error ?? "تعذّر الحفظ في السير الأساسي"); return null; }
    setData((d) => ({ ...d, draftId: json.id }));
    return json.id as string;
  };

  const patchData = async (patch: Partial<WizardData>) => {
    const id = data.draftId;
    if (!id) return;
    const body: Record<string, unknown> = {};
    if (patch.fullName !== undefined) body.fullName = patch.fullName;
    if (patch.preferredName !== undefined) body.preferredName = patch.preferredName;
    if (patch.birthDate !== undefined) body.birthDate = patch.birthDate;
    if (patch.deathDate !== undefined) body.deathDate = patch.deathDate;
    if (patch.shortBio !== undefined) body.shortBio = patch.shortBio;
    if (patch.biography !== undefined) body.biography = patch.biography;
    if (patch.story !== undefined) body.story = patch.story;
    if (patch.traits !== undefined) body.traits = patch.traits;
    if (patch.hobbies !== undefined) body.hobbies = patch.hobbies;
    if (patch.favoriteQuote !== undefined) body.favoriteQuote = patch.favoriteQuote;
    if (patch.achievements !== undefined) body.achievements = patch.achievements;
    if (patch.memorialPhrase !== undefined) body.memorialPhrase = patch.memorialPhrase;
    if (patch.template !== undefined) body.template = patch.template;
    if (patch.privacy !== undefined) body.privacy = patch.privacy;
    if (Object.keys(body).length === 0) return;
    await fetch(`/api/memorials/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).catch(() => {});
  };

  const goNext = async () => {
    setError("");
    if (step === 1 && !data.gender) { setError("اختر الجنس أولًا"); return; }
    if (step === 2) {
      if (!data.fullName.trim()) { setError("اسم الكامل مطلوب"); return; }
      setLoading(true);
      const id = await ensureDraft();
      setLoading(false);
      if (!id) return;
    } else if (step >= 3) {
      await patchData(data);
    }
    setStep((s) => Math.min(9, s + 1));
  };
  const goBack = () => setStep((s) => Math.max(1, s - 1));

  const finalize = async () => {
    setError("");
    setLoading(true);
    let id = data.draftId;
    if (!id) {
      const res = await fetch("/api/memorials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gender: data.gender,
          fullName: data.fullName,
          preferredName: data.preferredName,
          birthDate: data.birthDate || undefined,
          deathDate: data.deathDate || undefined,
          shortBio: data.shortBio || undefined,
          biography: data.biography || undefined,
          story: data.story || undefined,
          traits: data.traits,
          hobbies: data.hobbies || undefined,
          favoriteQuote: data.favoriteQuote || undefined,
          achievements: data.achievements || undefined,
          memorialPhrase: data.memorialPhrase || undefined,
          template: data.template,
          privacy: data.privacy,
        }),
      });
      if (res.status === 401) { router.push("/login"); return; }
      const json = await res.json();
      if (!res.ok) { setError(json.error ?? "تعذّر الإنشاء"); setLoading(false); return; }
      id = json.id;
    } else {
      await fetch(`/api/memorials/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ privacy: data.privacy, template: data.template }),
      }).catch(() => {});
    }

    // upload profile image + photos
    if (profileFile) {
      const fd = new FormData();
      fd.append("file", profileFile);
      fd.append("kind", "profile");
      await fetch(`/api/memorials/${id}/media`, { method: "POST", body: fd }).catch(() => {});
    }
    for (const f of photoFiles) {
      const fd = new FormData();
      fd.append("file", f);
      fd.append("kind", "photo");
      await fetch(`/api/memorials/${id}/media`, { method: "POST", body: fd }).catch(() => {});
    }
    for (const mem of memories) {
      await fetch(`/api/memorials/${id}/memories`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: mem, authorName: "عائلة" }),
      }).catch(() => {});
    }
    for (const row of familyRows) {
      await fetch(`/api/memorials/${id}/family`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: row.name, gender: row.gender, relationship: row.relationship, generation: row.generation, isLiving: row.isLiving }),
      }).catch(() => {});
    }

    setLoading(false);
    const res = await fetch(`/api/memorials/${id}`).catch(() => null);
    const json = res ? await res.json().catch(() => null) : null;
    try { localStorage.removeItem(STORAGE_KEY); } catch {}
    const slug = json?.memorial?.slug as string | undefined;
    router.push(slug ? `/memorial/${slug}` : `/dashboard/memorials/${id}`);
    router.refresh();
  };

  const addTrait = () => {
    const t = traitInput.trim();
    if (t && !data.traits.includes(t) && data.traits.length < 12) {
      setData((d) => ({ ...d, traits: [...d.traits, t] }));
    }
    setTraitInput("");
  };

  const addMemory = () => {
    const m = memoryInput.trim();
    if (m) setMemories((arr) => [...arr, m]);
    setMemoryInput("");
  };

  const addFamilyRow = () => {
    setFamilyRowError("");
    if (!familyName.trim()) { setFamilyRowError("الاسم مطلوب"); return; }
    setFamilyRows((arr) => [...arr, { name: familyName.trim(), gender: familyGender, relationship: familyRelation.trim(), generation: familyGen, isLiving: familyLiving }]);
    setFamilyName(""); setFamilyRelation(""); setFamilyLiving(true); setFamilyGen(1);
  };

  const progress = useMemo(() => Math.round(((step - 1) / 8) * 100), [step]);

  if (!mounted) return <div className="min-h-[60vh]" />;

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-10">
      {/* header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-sub font-bold tracking-widest text-[#b96f49]">ATHAR — أَثَر</p>
          <h1 className="mt-1 font-display font-extrabold text-3xl sm:text-4xl text-[#3a2c1c] dark:text-[#f6ebdd]">
            {q(data.gender, "أنشئ صفحة تذكارية", "أنشئ صفحة تذكارية")}
          </h1>
          <p className="mt-2 text-sm leading-7 text-[#6b4b2e] dark:text-[#c4b091]">
            {q(data.gender, "سجّل قصة حياة رجل أحبّناه، بحبّ وروية.", "سجّل قصة حياة امرأة أحبّناها، بحبّ وروية.")}
          </p>
        </div>
        <div className="text-left">
          <p className="font-num text-3xl text-[#765238] dark:text-[#e0c38d]">{step}<span className="text-lg">/9</span></p>
          <p className="text-xs text-[#8a6a4a]">{STEPS[step - 1]?.title}</p>
        </div>
      </div>

      {/* progress */}
      <div className="mt-6 h-2.5 rounded-full bg-[#ead9bd] dark:bg-[#33291f] overflow-hidden">
        <div className="h-full rounded-full bg-gradient-to-l from-[#d6a84f] to-[#b96f49] transition-all duration-500" style={{ width: `${Math.max(progress, 4)}%` }} />
      </div>

      {/* step indicator — compact */}
      <ol className="mt-6 hidden sm:flex items-center gap-1 flex-wrap">
        {STEPS.map((s) => (
          <li key={s.n} className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-sub font-bold transition-all",
            s.n === step ? "border-[#765238] bg-[#765238] text-[#f6ebdd]" :
              s.n < step ? "border-[#d6a84f]/60 bg-[#f3e2c6] text-[#765238]" :
                "border-[#d9c3a0] text-[#a68a68]"
          )}>
            <Check className={cn("w-3.5 h-3.5", s.n < step ? "block" : "hidden")} />
            {s.n}. {s.title}
          </li>
        ))}
      </ol>

      <div className="mt-8 rounded-3xl border-2 border-[#d9c3a0] bg-[#fdf8ef] p-6 sm:p-8 shadow-[0_20px_60px_-30px_rgba(72,48,24,0.5)] dark:border-[#3a3128] dark:bg-[#241f18]">
        {/* ── step 1: gender ── */}
        {step === 1 && (
          <div role="group" aria-label="جنس المُنشِئ">
            <h2 className="font-sub font-bold text-xl text-[#3a2c1c] dark:text-[#f6ebdd]">
              {q(data.gender, "من نشرف على إنشائه؟ (الجنس أولاً)", "من نشرف على إنشائها؟ (الجنس أولًا)")}
            </h2>
            <p className="mt-1 text-sm text-[#6b4b2e] dark:text-[#c4b091]">لنبنِ الكتابة بشكل يلائم رحلته.</p>
            <div className="mt-6 grid sm:grid-cols-2 gap-4">
              {(["male", "female"] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => { set("gender", g); const id = null; void id; }}
                  aria-pressed={data.gender === g}
                  className={cn(
                    "pressable rounded-2xl border-2 p-8 text-center transition-all",
                    data.gender === g
                      ? "border-[#8a6a34] bg-gradient-to-b from-[#f3e2c6] to-[#e8d3ae] shadow-[0_12px_30px_-12px_rgba(150,105,40,0.55)]"
                      : "border-[#d9c3a0] bg-[#fdf6ea] hover:border-[#b96f49]"
                  )}
                >
                  <span className="text-4xl">{g === "male" ? "♂" : "♀"}</span>
                  <span className="mt-3 block font-display font-extrabold text-lg text-[#3a2c1c] dark:text-[#f6ebdd]">{g === "male" ? "رجل" : "امرأة"}</span>
                  <span className="mt-1 block text-xs text-[#8a6a4a]">{g === "male" ? "الأسئلة والمراجعات بصيغ رجالية" : "الأسئلة والمراجعات بصيغ نسائية"}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ── step 2: basics ── */}
        {step === 2 && (
          <FieldGroup title={q(data.gender, "ما اسمه الكامل؟", "ما اسمها الكامل؟")} hint="البيانات الأساسية تظهر على بطاقة المشاركة والصفحة.">
            <TextField label="الاسم الكامل *" value={data.fullName} onChange={(v) => set("fullName", v)} placeholder={q(data.gender, "مثال: أحمد محمد", "مثال: فاطمة خالد")} required />
            <TextField label={q(data.gender, "بماذا كان يُعرف بين أهله وأصدقائه؟", "بماذا كانت تُعرف بين أهلها وأصدقائها؟")} value={data.preferredName} onChange={(v) => set("preferredName", v)} placeholder="اللقب المحبّب…" />
            <div className="grid sm:grid-cols-2 gap-4">
              <TextField label="تاريخ الميلاد" type="date" value={data.birthDate} onChange={(v) => set("birthDate", v)} />
              <TextField label="تاريخ الوفاة" type="date" value={data.deathDate} onChange={(v) => set("deathDate", v)} />
            </div>
          </FieldGroup>
        )}

        {/* ── step 3: story ── */}
        {step === 3 && (
          <FieldGroup title={q(data.gender, "كيف كانت رحلته في الحياة؟", "كيف كانت رحلتها في الحياة؟")} hint="اكتب بحبّ، لا بترتيب ثانوي.">
            <TextField label="نبذة قصيرة" value={data.shortBio} onChange={(v) => set("shortBio", v)} placeholder="جملة أو جملتان…" />
            <TextArea label="السيرة / قصة الحياة" value={data.biography} onChange={(v) => set("biography", v)} placeholder={q(data.gender, "ماذا كان يفعل يوميًا؟ ما هواياته؟", "ماذا كانت تفعل يوميًا؟ ما هواياتها؟")} />
            <TextArea label="أهم اللحظات (مواقف عامة)" value={data.story} onChange={(v) => set("story", v)} placeholder="أفضل ما تذكرناه منه…" />
            <TextArea label={q(data.gender, "أبرز صفاته", "أبرز صفاتها")} value={data.traits.join("، ")} onChange={(v) => setData((d) => ({ ...d, traits: v.split(/[،,]/).map((t) => t.trim()).filter(Boolean).slice(0, 12) }))} placeholder="شجاعة، رحمة، مرح…" />
            <TextField label={q(data.gender, "الأشياء التي كان يحبها", "الأشياء التي كانت تحبها")} value={data.hobbies} onChange={(v) => set("hobbies", v)} placeholder="…" />
            <TextField label={q(data.gender, "ما أبرز إنجازاته؟", "ما أبرز إنجازاتها؟")} value={data.achievements} onChange={(v) => set("achievements", v)} placeholder="…" />
            <TextField label="اقتباس جميل" value={data.favoriteQuote} onChange={(v) => set("favoriteQuote", v)} placeholder="…" />
            <TextField label="عبارة التذكير (اختياري)" value={data.memorialPhrase} onChange={(v) => set("memorialPhrase", v)} placeholder="لأن بعض الآثار لا تغيب." />
          </FieldGroup>
        )}

        {/* ── step 4: photos & memories ── */}
        {step === 4 && (
          <FieldGroup title="الصور والذكريات" hint="الصور تُخزَّن بخصوصيتها: لا تُعرض علنًا إلا إذا اعتمدت الخصوصية العامة.">
            <div className="space-y-5">
              <div className="rounded-2xl border border-[#d9c3a0] bg-[#fdf6ea] p-4">
                <p className="text-sm font-sub font-bold text-[#4a3626]">الصورة الشخصية</p>
                <input type="file" accept="image/*" onChange={(e) => setProfileFile(e.target.files?.[0] ?? null)} className="mt-2 block text-sm" />
              </div>
              <div className="rounded-2xl border border-[#d9c3a0] bg-[#fdf6ea] p-4">
                <p className="text-sm font-sub font-bold text-[#4a3626]">صور من الحياة (حتى 8)</p>
                <input type="file" accept="image/*" multiple onChange={(e) => {
                  const files = Array.from(e.target.files ?? []);
                  if (files.length > 8) setPhotoError("حتى 8 صور في المرة الواحدة");
                  setPhotoFiles((prev) => [...prev, ...files.slice(0, Math.max(0, 8 - prev.length))]);
                }} className="mt-2 block text-sm" />
                {photoError && <p className="mt-2 text-xs text-[#b4553d] font-bold">{photoError}</p>}
                <p className="mt-2 text-xs text-[#8a6a4a]">المحدد الآن: {photoFiles.length} صورة</p>
              </div>
              <div className="rounded-2xl border border-[#d9c3a0] bg-[#fdf6ea] p-4">
                <p className="text-sm font-sub font-bold text-[#4a3626]">ذكريات مكتوبة</p>
                <textarea value={memoryInput} onChange={(e) => setMemoryInput(e.target.value)} rows={3} placeholder="اكتب ذكرى جميلة…" className="mt-2 w-full rounded-xl border border-[#d9c3a0] bg-white p-3 text-sm" />
                <div className="mt-2 flex items-center justify-between">
                  <button type="button" onClick={addMemory} disabled={!memoryInput.trim()} className="pressable inline-flex items-center gap-1.5 rounded-lg border border-[#8a6a34] bg-[#d6a84f] px-3 py-1.5 text-xs font-sub font-bold text-[#2c2416] disabled:opacity-50">
                    <Plus className="w-3.5 h-3.5" /> إضافة ذكرى
                  </button>
                  <span className="text-xs text-[#8a6a4a]">{memories.length} ذكرى</span>
                </div>
                {memories.length > 0 && (
                  <ul className="mt-3 space-y-1.5">
                    {memories.map((m, i) => (
                      <li key={i} className="flex items-center justify-between gap-2 rounded-lg bg-[#f3e2c6] px-3 py-2 text-xs text-[#4a3626]">
                        <span className="line-clamp-2">{m}</span>
                        <button type="button" aria-label="حذف" onClick={() => setMemories((arr) => arr.filter((_, j) => j !== i))} className="text-[#b4553d]"><Trash2 className="w-3.5 h-3.5" /></button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </FieldGroup>
        )}

        {/* ── step 5: family (optional) ── */}
        {step === 5 && (
          <FieldGroup title={q(data.gender, "بيانات العائلة — اختياري", "بيانات العائلة — اختياري")} hint="تُحفظ شجرة العائلة كأساس للأرشفة، ولا تُعرض أحياء الأحياء بلا موافقة.">
            <div className="grid sm:grid-cols-2 gap-3">
              <TextField label="اسم الفرد" value={familyName} onChange={setFamilyName} placeholder="الاسم" />
              <TextField label="العلاقة" value={familyRelation} onChange={setFamilyRelation} placeholder="ابن، زوجة، والد…" />
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2 text-sm font-sub font-bold text-[#4a3626]">
                <select value={familyGender} onChange={(e) => setFamilyGender(e.target.value as "male" | "female")} className="rounded-lg border border-[#d9c3a0] bg-white px-2 py-1.5 text-sm">
                  <option value="male">رجل</option>
                  <option value="female">امرأة</option>
                </select>
              </label>
              <label className="flex items-center gap-2 text-sm font-sub font-bold text-[#4a3626]">
                جيل
                <input type="number" min={1} max={6} value={familyGen} onChange={(e) => setFamilyGen(Math.max(1, parseInt(e.target.value) || 1))} className="w-16 rounded-lg border border-[#d9c3a0] bg-white px-2 py-1.5 text-sm" />
              </label>
              <label className="flex items-center gap-2 text-sm font-sub font-bold text-[#4a3626]">
                <input type="checkbox" checked={familyLiving} onChange={(e) => setFamilyLiving(e.target.checked)} className="h-4 w-4" /> حيّ
              </label>
              <button type="button" onClick={addFamilyRow} className="pressable inline-flex items-center gap-1.5 rounded-lg border border-[#8a6a34] bg-[#d6a84f] px-3 py-1.5 text-xs font-sub font-bold text-[#2c2416]">
                <Plus className="w-3.5 h-3.5" /> إضافة إلى الشجرة
              </button>
            </div>
            {familyRowError && <p className="mt-2 text-xs text-[#b4553d] font-bold">{familyRowError}</p>}
            {familyRows.length > 0 && (
              <ul className="mt-4 space-y-1.5">
                {familyRows.map((r, i) => (
                  <li key={i} className="flex items-center justify-between gap-2 rounded-lg bg-[#f3e2c6] px-3 py-2 text-xs text-[#4a3626]">
                    <span>{r.name} · {r.relationship || "—"} · جيل {r.generation} {r.isLiving ? "(حيّ)" : ""}</span>
                    <button type="button" aria-label="حذف" onClick={() => setFamilyRows((arr) => arr.filter((_, j) => j !== i))} className="text-[#b4553d]"><Trash2 className="w-3.5 h-3.5" /></button>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-4 text-xs text-[#8a6a4a]">يجوز تخطي هذه الخطوة الآن.</p>
          </FieldGroup>
        )}

        {/* ── step 6: template ── */}
        {step === 6 && (
          <FieldGroup title="اختر القالب" hint="القالب مسؤول عن شكل الصفحة الافتتاحية.">
            <div className="grid sm:grid-cols-2 gap-3">
              {TEMPLATE_OPTIONS.map((t) => (
                <button key={t.id} type="button" onClick={() => set("template", t.id)} aria-pressed={data.template === t.id}
                  className={cn("pressable rounded-2xl border-2 p-4 text-right transition-all", data.template === t.id ? "border-[#8a6a34] bg-[#fdf6ea] shadow-[0_10px_26px_-14px_rgba(150,105,40,0.6)]" : "border-[#d9c3a0] bg-[#fdf6ea] hover:border-[#b96f49]")}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-sub font-bold text-[#3a2c1c] dark:text-[#f6ebdd]">{t.label}</span>
                    <span className="h-5 w-5 rounded-full border-2 border-[#765238]" style={{ background: t.accent }} />
                  </div>
                  <p className="mt-1 text-xs text-[#6b4b2e]">{t.desc}</p>
                </button>
              ))}
            </div>
          </FieldGroup>
        )}

        {/* ── step 7: privacy ── */}
        {step === 7 && (
          <FieldGroup title="مستوى الخصوصية" hint="تُطبَّق الخصوصية على الخادم: لا يظهر محتوى خاص إلا لصاحبه.">
            <div className="space-y-3">
              {([
                { id: "public", label: "عام", text: "يظهر في لوحة الاستكشاف والبحث." },
                { id: "unlisted", label: "غير مدرج", text: "متاح بالرابط فقط، لا يظهر في الاستكشاف." },
                { id: "private", label: "خاص", text: "الصفحة مرئية لأصحابها فقط، ولا تُفهرس." },
              ] as const).map((p) => (
                <label key={p.id} className={cn("flex items-start gap-3 rounded-2xl border-2 p-4 cursor-pointer transition-all", data.privacy === p.id ? "border-[#8a6a34] bg-[#fdf6ea]" : "border-[#d9c3a0] bg-transparent hover:border-[#b96f49]")}>
                  <input type="radio" name="privacy" value={p.id} checked={data.privacy === p.id} onChange={() => set("privacy", p.id)} className="mt-1 h-5 w-5 accent-[#d6a84f]" />
                  <span>
                    <span className="block font-sub font-bold text-[#3a2c1c] dark:text-[#f6ebdd]">{p.label}</span>
                    <span className="mt-1 block text-xs text-[#6b4b2e]">{p.text}</span>
                  </span>
                </label>
              ))}
            </div>
          </FieldGroup>
        )}

        {/* ── step 8: review ── */}
        {step === 8 && (
          <FieldGroup title="مراجعة البيانات" hint="راجع قبل الإنشاء. يمكنك العودة لأي خطوة.">
            <div className="rounded-2xl bg-[#fdf6ea] border border-[#d9c3a0] p-5 space-y-3 text-sm">
              <ReviewRow label="الجنس" value={q(data.gender, "رجل", "امرأة")} />
              <ReviewRow label="الاسم" value={data.fullName} />
              <ReviewRow label="بماذا كان يُعرف" value={data.preferredName || "—"} />
              <ReviewRow label="الميلاد / الوفاة" value={`${data.birthDate || "—"} · ${data.deathDate || "—"}`} />
              <ReviewRow label="النبذة" value={data.shortBio || "—"} />
              <ReviewRow label="أبرز الصفات" value={data.traits.join("، ") || "—"} />
              <ReviewRow label="الصور" value={`${photoFiles.length + (profileFile ? 1 : 0)} صورة`} />
              <ReviewRow label="الذكريات المكتوبة" value={String(memories.length)} />
              <ReviewRow label="أفراد العائلة" value={String(familyRows.length)} />
              <ReviewRow label="القالب" value={TEMPLATE_OPTIONS.find((t) => t.id === data.template)?.label ?? data.template} />
              <ReviewRow label="الخصوصية" value={data.privacy === "public" ? "عام" : data.privacy === "unlisted" ? "غير مدرج" : "خاص"} />
            </div>
          </FieldGroup>
        )}

        {/* ── step 9: create ── */}
        {step === 9 && (
          <FieldGroup title="جاهز؟" hint="سيسجّل ATHAR الصفحة الآن، ويُنشر الرابط على حسب الخصوصية.">
            <div className="rounded-2xl border-2 border-dashed border-[#d6a84f] bg-gradient-to-b from-[#fdf6ea] to-[#f3e2c6] p-8 text-center">
              <Sparkles className="mx-auto h-10 w-10 text-[#d6a84f]" />
              <p className="mt-4 font-display font-extrabold text-xl text-[#3a2c1c] dark:text-[#f6ebdd]">
                {q(data.gender, `سنحفظ قصة ${data.fullName || "جسده"} في هذا القالب".`, `سنحفظ قصة ${data.fullName || "جسدها"} في هذا القالب".`)}
              </p>
              <p className="mt-2 text-xs text-[#8a6a4a]">لن تظهر الصفحة في الاستكشاف إلا إذا اخترت الخصوصية العامة.</p>
            </div>
          </FieldGroup>
        )}

        {error && <p role="alert" className="mt-5 rounded-xl border border-[#b4553d]/40 bg-[#f6e0d3] px-4 py-2.5 text-sm font-sub font-bold text-[#8a3a24]">{error}</p>}

        {/* nav */}
        <div className="mt-8 flex items-center justify-between gap-3 border-t border-[#e3d2b8] dark:border-[#3a3128] pt-6">
          <button type="button" onClick={goBack} disabled={step === 1 || loading} className="pressable inline-flex items-center gap-2 rounded-xl border-2 border-[#c8a477] px-4 py-2.5 text-sm font-sub font-bold text-[#765238] disabled:opacity-40 dark:border-[#3a3128] dark:text-[#e0c38d]">
            <ArrowRight className="w-4 h-4" /> السابق
          </button>
          {step < 9 ? (
            <button type="button" onClick={goNext} disabled={loading} className="pressable inline-flex items-center gap-2 rounded-xl border-2 border-[#8a6a34] bg-gradient-to-b from-[#e2bb6d] to-[#d6a84f] px-6 py-2.5 text-sm font-sub font-bold text-[#2c2416] disabled:opacity-50">
              {loading ? "جارٍ الحفظ…" : "التالي"} <ArrowLeft className="w-4 h-4" />
            </button>
          ) : (
            <button type="button" onClick={finalize} disabled={loading || !data.fullName.trim()} className="pressable inline-flex items-center gap-2 rounded-xl border-2 border-[#8a6a34] bg-gradient-to-b from-[#e2bb6d] to-[#d6a84f] px-6 py-2.5 text-sm font-sub font-bold text-[#2c2416] disabled:opacity-50">
              {loading ? "جارٍ الإنشاء…" : "إنشاء الصفحة"} <Rocket className="w-4 h-4" />
            </button>
          )}
        </div>
        {step > 1 && (
          <p className="mt-4 text-center text-[11px] text-[#8a6a4a]">تم حفظ المسودة تلقائيًا على هذا المتصفح، وتُحفَظ النسخة على السير عند الانتقال للخطوة التالية.</p>
        )}
      </div>
    </div>
  );
}

/* ── building blocks ── */

function FieldGroup({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="font-sub font-bold text-xl text-[#3a2c1c] dark:text-[#f6ebdd]">{title}</h2>
      {hint && <p className="mt-1 text-sm text-[#6b4b2e] dark:text-[#c4b091]">{hint}</p>}
      <div className="mt-5 space-y-4">{children}</div>
    </div>
  );
}

function TextField({ label, value, onChange, placeholder, required, type = "text" }: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string; required?: boolean; type?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-sub font-bold text-[#4a3626] dark:text-[#ead9bd]">{label}</span>
      <input type={type} value={value} required={required} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="u-input" />
    </label>
  );
}

function TextArea({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-sub font-bold text-[#4a3626] dark:text-[#ead9bd]">{label}</span>
      <textarea value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} rows={4} className="u-input resize-y" />
    </label>
  );
}

function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-[#ead9bd] dark:border-[#33291f] pb-2 last:border-0 last:pb-0">
      <span className="text-[#8a6a4a] font-sub">{label}</span>
      <span className="text-[#3a2c1c] dark:text-[#f6ebdd] font-sub font-bold text-left max-w-[60%] truncate" title={value}>{value}</span>
    </div>
  );
}
