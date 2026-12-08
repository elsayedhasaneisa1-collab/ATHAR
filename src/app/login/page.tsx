"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AuthShell, Field } from "@/components/auth-shell";
import { Button } from "@/components/buttons";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? "تعذّر الدخول"); setLoading(false); return; }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("تعذّر الوصول إلى الخادم، حاول مرة أخرى");
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="أهلاً بعودتك"
      subtitle="سجّل دخولك لتستمر في حفظ الأثر."
      footer={
        <p className="flex flex-wrap items-center justify-between gap-2 text-sm text-[#6b4b2e] dark:text-[#c4b091]">
          <span>ليس لديك حساب؟ <Link href="/register" className="font-bold text-[#765238] dark:text-[#e0c38d] underline underline-offset-4 decoration-[#d6a84f]">أنشئ حسابًا</Link></span>
          <Link href="/forgot-password" className="hover:text-[#765238] dark:hover:text-[#e0c38d]">نسيت كلمة المرور؟</Link>
        </p>
      }
    >
      <form onSubmit={submit} className="space-y-4" noValidate dir="rtl">
        <Field label="البريد الإلكتروني">
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            className="u-input text-left"
            dir="ltr"
          />
        </Field>
        <Field label="كلمة المرور">
          <input
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="u-input text-left"
            dir="ltr"
          />
        </Field>
        {error ? (
          <p role="alert" className="rounded-xl border border-[#b4553d]/40 bg-[#f6e0d3] px-4 py-2.5 text-sm font-sub font-bold text-[#8a3a24]">{error}</p>
        ) : null}
        <Button type="submit" loading={loading} className="w-full justify-center" size="lg">
          دخول إلى المنصة
        </Button>
      </form>
    </AuthShell>
  );
}
