"use client";

import { useState } from "react";
import Link from "next/link";
import { AuthShell, Field } from "@/components/auth-shell";
import { Button } from "@/components/buttons";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) { setError("تعذّر إرسال الرابط، حاول لاحقًا"); setLoading(false); return; }
      setDone(true);
    } catch {
      setError("تعذّر الوصول إلى الخادم، حاول مرة أخرى");
    }
    setLoading(false);
  };

  return (
    <AuthShell
      title="نسيت كلمة المرور؟"
      subtitle="أدخل بريدك الإلكتروني وسنرسل لك رابطًا لإعادة التعيين."
      footer={<p className="text-sm text-[#6b4b2e] dark:text-[#c4b091]"><Link href="/login" className="font-bold text-[#765238] dark:text-[#e0c38d] underline underline-offset-4 decoration-[#d6a84f]">العودة لتسجيل الدخول</Link></p>}
    >
      {done ? (
        <div role="status" className="rounded-2xl border border-[#d6a84f]/60 bg-[#fdf6ea] p-5 text-center dark:bg-[#2a241b]">
          <p className="font-sub font-bold text-[#3a2c1c] dark:text-[#f6ebdd]">تم استلام طلبك</p>
          <p className="mt-2 text-sm leading-7 text-[#6b4b2e] dark:text-[#c4b091]">إذا كان البريد مسجّلًا لدينا فسيصلك رابط إعادة التعيين في دقائق.</p>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <Field label="البريد الإلكتروني">
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" className="u-input text-left" dir="ltr" />
          </Field>
          {error ? <p role="alert" className="rounded-xl border border-[#b4553d]/40 bg-[#f6e0d3] px-4 py-2.5 text-sm font-sub font-bold text-[#8a3a24]">{error}</p> : null}
          <Button type="submit" loading={loading} className="w-full justify-center" size="lg">إرسال رابط إعادة التعيين</Button>
        </form>
      )}
    </AuthShell>
  );
}
