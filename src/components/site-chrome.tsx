import Link from "next/link";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { getSessionUser } from "@/lib/auth";
import { Menu, X, Bell, User as UserIcon, LayoutDashboard } from "lucide-react";
import { MobileNav } from "./mobile-nav";
import { db } from "@/db";
import { notifications } from "@/db/schema";
import { eq, and, isNull, count } from "drizzle-orm";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "/explore", label: "استكشف" },
  { href: "/quran", label: "القرآن" },
  { href: "/tasbeeh", label: "السبحة" },
  { href: "/pricing", label: "الباقات" },
  { href: "/about", label: "من نحن" },
];

export async function SiteHeader() {
  const user = await getSessionUser();
  let unread = 0;
  if (user) {
    const [{ c }] = await db
      .select({ c: count() })
      .from(notifications)
      .where(and(eq(notifications.userId, user.id), isNull(notifications.readAt)));
    unread = c as number;
  }
  return (
    <header className="sticky top-0 z-40 border-b border-[#e3d2b8] bg-[#fdf8ef]/85 backdrop-blur-xl dark:border-[#3a3128] dark:bg-[#241f18]/85">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link href="/" aria-label="ATHAR — الصفحة الرئيسية" className="shrink-0">
          <Logo size="sm" />
        </Link>
        <nav className="hidden lg:flex items-center gap-1" aria-label="التنقل الرئيسي">
          {navLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="px-4 py-2 rounded-xl font-sub font-semibold text-sm text-[#6b4b2e] hover:bg-[#f0e4cf] hover:text-[#3a2c1c] transition-colors dark:text-[#d8c4a2] dark:hover:bg-[#33291f] dark:hover:text-[#f3e6d0]"
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle className="hidden sm:inline-flex w-10 h-10 items-center justify-center rounded-xl border-2 border-[#d9c3a0] text-[#765238] hover:border-[#765238] hover:bg-[#f3e6d0] transition-all dark:border-[#3a3128] dark:text-[#e0c38d] dark:hover:bg-[#33291f]" />
          {user ? (
            <>
              <Link href="/notifications" aria-label="الإشعارات" className="relative inline-flex w-10 h-10 items-center justify-center rounded-xl border-2 border-[#d9c3a0] text-[#765238] hover:border-[#765238] transition-all dark:border-[#3a3128] dark:text-[#e0c38d]">
                <Bell className="w-5 h-5" />
                {unread > 0 && (
                  <span className="absolute -top-1.5 -left-1.5 min-w-5 h-5 px-1 rounded-full bg-[#b4553d] text-white text-[11px] font-bold grid place-items-center">{unread}</span>
                )}
              </Link>
              <Link href="/dashboard" aria-label="لوحة المستخدم" className="relative hidden sm:inline-flex w-10 h-10 items-center justify-center rounded-xl border-2 border-[#d9c3a0] text-[#765238] hover:border-[#765238] transition-all dark:border-[#3a3128] dark:text-[#e0c38d]">
                <LayoutDashboard className="w-5 h-5" />
              </Link>
              <Link href="/dashboard/profile" className="hidden sm:flex items-center gap-2 rounded-xl border-2 border-[#d9c3a0] bg-[#fdf6ea] px-3 py-1.5 text-sm font-sub font-bold text-[#4a3626] hover:border-[#765238] transition-all dark:border-[#3a3128] dark:bg-[#2a241b] dark:text-[#f0e4cf]">
                {user.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={user.avatarUrl} alt="" className="w-7 h-7 rounded-full object-cover" />
                ) : (
                  <span className="w-7 h-7 rounded-full bg-gradient-to-br from-[#d6a84f] to-[#765238] text-white flex items-center justify-center text-xs font-bold">{user.name[0]}</span>
                )}
                <span className="max-w-[90px] truncate">{user.name}</span>
              </Link>
            </>
          ) : (
            <>
              <Link href="/login" className="hidden sm:inline-flex px-4 py-2 rounded-xl font-sub font-bold text-sm text-[#765238] hover:bg-[#f0e4cf] transition-colors dark:text-[#e0c38d] dark:hover:bg-[#33291f]">دخول</Link>
              <Link href="/register" className="hidden sm:inline-flex items-center gap-2 rounded-xl border-2 border-[#8a6a34] bg-gradient-to-b from-[#e2bb6d] to-[#d6a84f] px-4 py-2 text-sm font-sub font-bold text-[#2c2416] shadow-[0_8px_20px_-8px_rgba(188,138,53,0.6)] hover:brightness-105 transition-all">
                <UserIcon className="w-4 h-4" /> أنشئ صفحة
              </Link>
            </>
          )}
          <MobileNav user={user} variant="mobile" />
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-[#e3d2b8] bg-[#f6ebdd] dark:border-[#3a3128] dark:bg-[#1e1a13]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 grid gap-10 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo />
          <p className="mt-4 max-w-md text-sm leading-7 text-[#6b4b2e] dark:text-[#c4b091]">
            مساحة تحفظ سيرة من نحب، وتجمع الذكريات التي لا تنتهي.
            <br />
            <span className="font-display text-[#765238] dark:text-[#e0c38d]">لأن بعض الآثار لا تغيب.</span>
          </p>
        </div>
        <div>
          <h3 className="font-sub font-bold text-[#3a2c1c] dark:text-[#f0e4cf]">المنصة</h3>
          <ul className="mt-3 space-y-2 text-sm text-[#6b4b2e] dark:text-[#c4b091]">
            <li><Link href="/explore" className="hover:text-[#765238] dark:hover:text-[#e0c38d] transition-colors">استكشف الذكريات</Link></li>
            <li><Link href="/pricing" className="hover:text-[#765238] dark:hover:text-[#e0c38d] transition-colors">الباقات</Link></li>
            <li><Link href="/quran" className="hover:text-[#765238] dark:hover:text-[#e0c38d] transition-colors">القرآن</Link></li>
            <li><Link href="/tasbeeh" className="hover:text-[#765238] dark:hover:text-[#e0c38d] transition-colors">السبحة</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="font-sub font-bold text-[#3a2c1c] dark:text-[#f0e4cf]">الخصوصية والأمان</h3>
          <ul className="mt-3 space-y-2 text-sm text-[#6b4b2e] dark:text-[#c4b091]">
            <li><Link href="/terms" className="hover:text-[#765238] dark:hover:text-[#e0c38d] transition-colors">الشروط والأحكام</Link></li>
            <li><Link href="/privacy" className="hover:text-[#765238] dark:hover:text-[#e0c38d] transition-colors">سياسة الخصوصية</Link></li>
            <li><Link href="/contact" className="hover:text-[#765238] dark:hover:text-[#e0c38d] transition-colors">تواصل معنا</Link></li>
            <li><Link href="/about" className="hover:text-[#765238] dark:hover:text-[#e0c38d] transition-colors">عن ATHAR</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-[#e3d2b8] dark:border-[#3a3128]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#8a6a4a] dark:text-[#9d8768]">
          <p>© {new Date().getFullYear()} ATHAR — أَثَر · جميع الحقوق محفوظة</p>
          <p className="font-en-title tracking-widest text-[10px] opacity-70">FOR SOME DEEDS NEVER FADE</p>
        </div>
      </div>
    </footer>
  );
}
