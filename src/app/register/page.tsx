"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AuthShell, Field } from "@/components/auth-shell";
import { Button } from "@/components/buttons";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (password.length < 8) { setError("كلمة المرور يجب أن تكون 8 أحرف على الأقل"); return; }
    if (password !== confirm) { setError("كلمتا المرور غير متطابقتين"); return; }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? "تعذّر التسجيل"); setLoading(false); return; }
      router.push("/create");
      router.refresh();
    } catch {
      setError("تعذّر الوصول إلى الخادم، حاول مرة أخرى");
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="أنشئ حسابك"
      subtitle="اربط اسمكم، سيرة أهلكم، وحكايات العائلة في مكان واحد."
      footer={
        <p className="text-sm text-[#6b4b2e] dark:text-[#c4b091]">
          لديك حساب؟ <Link href="/login" className="font-bold text-[#765238] dark:text-[#e0c38d] underline underline-offset-4 decoration-[#d6a84f]">سجّل دخولك</Link>
        </p>
      }
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field label="الاسم الكامل">
          <input type="text" required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="الاسم الكامل" className="u-input" />
        </Field>
        <Field label="البريد الإلكتروني">
          <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" className="u-input text-left" dir="ltr" />
        </Field>
        <Field label="كلمة المرور">
          <input type="password" required autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="8 أحرف على الأقل" className="u-input text-left" dir="ltr" />
        </Field>
        <Field label="تأكيد كلمة المرور">
          <input type="password" required autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="أعد إدخال كلمة المرور" className="u-input text-left" dir="ltr" />
        </Field>
        {error ? (
          <p role="alert" className="rounded-xl border border-[#b4553d]/40 bg-[#f6e0d3] px-4 py-2.5 text-sm font-sub font-bold text-[#8a3a24]">{error}</p>
        ) : null}
        <Button type="submit" loading={loading} className="w-full justify-center" size="lg">إنشاء الحساب</Button>
      </form>
    </AuthShell>
  );
}
