import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, LogOut } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { ProfileForm } from "@/components/profile-form";

export const metadata: Metadata = { title: "حسابي", robots: { index: false, follow: false } };

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-12">
      <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-sm font-sub font-bold text-[#765238] hover:underline underline-offset-4">
        <ArrowLeft className="h-4 w-4" /> العودة للوحة
      </Link>
      <h1 className="mt-5 font-display font-extrabold text-3xl text-[#3a2c1c] dark:text-[#f6ebdd]">حسابي</h1>
      <p className="mt-2 text-sm text-[#6b4b2e] dark:text-[#c4b091]">بياناتك تساعدنا على حفظ أثر عائلتك.</p>
      <div className="mt-6"><ProfileForm name={user.name} email={user.email} /></div>
      <form action="/api/auth/logout" method="POST" className="mt-6">
        <button type="submit" className="pressable inline-flex items-center gap-2 rounded-xl border-2 border-[#b4553d]/60 bg-[#f6e0d3] px-5 py-2.5 text-sm font-sub font-bold text-[#8a3a24] hover:bg-[#eecdc0]">
          <LogOut className="h-4 w-4" /> تسجيل الخروج
        </button>
      </form>
    </div>
  );
}
