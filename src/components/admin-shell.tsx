import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import type { ReactNode } from "react";
import { LayoutDashboard, Users, Heart, CreditCard, ListChecks, Settings, Shield, FileArchive, Share2 } from "lucide-react";

const links = [
  { href: "/admin", label: "نظرة عامة", icon: LayoutDashboard },
  { href: "/admin/users", label: "المستخدمون", icon: Users },
  { href: "/admin/memorials", label: "الصفحات", icon: Heart },
  { href: "/admin/payments", label: "المدفوعات", icon: CreditCard },
  { href: "/admin/plans", label: "الباقات", icon: ListChecks },
  { href: "/admin/settings", label: "الإعدادات", icon: Settings },
  { href: "/admin/audit", label: "السجل", icon: Shield },
  { href: "/admin/og", label: "OG & SEO", icon: Share2 },
];

export async function AdminShell({ children, title }: { children: ReactNode; title: string }) {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "admin" && user.role !== "superadmin") redirect("/dashboard");

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <p className="text-[10px] font-sub font-bold tracking-[0.35em] text-[#b4553d]">ATHAR · ADMIN — لوحة إدارة المنصة</p>
      <h1 className="mt-1 font-display font-extrabold text-3xl text-[#3a2c1c] dark:text-[#f6ebdd]">{title}</h1>

      <nav aria-label="أقسام الإدارة" className="mt-6 flex flex-wrap gap-2">
        {links.map((l) => (
          <Link key={l.href} href={l.href}
            className="pressable inline-flex items-center gap-2 rounded-xl border-2 border-[#d9c3a0] bg-[#fdf6ea] px-3.5 py-2 text-xs font-sub font-bold text-[#765238] transition-all hover:border-[#765238] hover:bg-[#f3e6d0]">
            <l.icon className="h-4 w-4" /> {l.label}
          </Link>
        ))}
      </nav>

      <section className="mt-6">{children}</section>
    </div>
  );
}
