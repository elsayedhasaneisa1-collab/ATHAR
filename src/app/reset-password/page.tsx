"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { AuthShell, Field } from "@/components/auth-shell";
import { Button } from "@/components/buttons";

function ResetForm() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("token") ?? "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!token) setError("رابط غير صالح أو منتهي الصلاحية");
  }, [token]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (password.length < 8) { setError("كلمة المرور يجب أن تكون 8 أحرف على الأقل"); return; }
    if (password !== confirm) { setError("كلمتا المرور غير متطابقتين"); return; }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? "تعذّر إعادة التعيين"); setLoading(false); return; }
      setDone(true);
      setTimeout(() => router.push("/login"), 1800);
    } catch {
      setError("تعذّر الوصول إلى الخادم، حاول مرة أخرى");
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div role="status" className="rounded-2xl border border-[#d6a84f]/60 bg-[#fdf6ea] p-6 text-center dark:bg-[#2a241b]">
        <p className="font-sub font-bold text-[#3a2c1c] dark:text-[#f6ebdd]">تم تغيير كلمة المرور بنجاح</p>
        <p className="mt-2 text-xs text-[#6b4b2e] dark:text-[#c4b091]">سيتم توجيهك لصفحة الدخول…</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="كلمة المرور الجديدة">
        <input type="password" required autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className="u-input text-left" dir="ltr" />
      </Field>
      <Field label="تأكيد كلمة المرور">
        <input type="password" required autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className="u-input text-left" dir="ltr" />
      </Field>
      {error ? <p role="alert" className="rounded-xl border border-[#b4553d]/40 bg-[#f6e0d3] px-4 py-2.5 text-sm font-sub font-bold text-[#8a3a24]">{error}</p> : null}
      <Button type="submit" loading={loading} disabled={!token} className="w-full justify-center" size="lg">تعيين كلمة المرور</Button>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <AuthShell
      title="إعادة تعيين كلمة المرور"
      subtitle="أنشئ كلمة مرور جديدة لعائلتك."
      footer={<p className="text-sm text-[#6b4b2e] dark:text-[#c4b091]"><Link href="/login" className="font-bold text-[#765238] dark:text-[#e0c38d] underline underline-offset-4 decoration-[#d6a84f]">العودة لتسجيل الدخول</Link></p>}
    >
      <Suspense fallback={<p className="text-sm text-[#6b4b2e]">جارٍ التحميل…</p>}>
        <ResetForm />
      </Suspense>
    </AuthShell>
  );
}
