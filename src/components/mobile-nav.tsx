"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

interface MobileNavProps {
  user: { id: string; name: string; role: string } | null;
  variant?: "mobile";
}

const links = [
  { href: "/explore", label: "استكشف" },
  { href: "/quran", label: "القرآن" },
  { href: "/tasbeeh", label: "السبحة" },
  { href: "/pricing", label: "الباقات" },
  { href: "/about", label: "من نحن" },
];

export function MobileNav({ user }: MobileNavProps) {
  const [open, setOpen] = useState(false);
  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-label={open ? "إغلاق القائمة" : "فتح القائمة"}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex w-10 h-10 items-center justify-center rounded-xl border-2 border-[#d9c3a0] text-[#765238] dark:border-[#3a3128] dark:text-[#e0c38d]"
      >
        {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>
      {open && (
        <div className="absolute top-16 right-0 left-0 z-40 border-b border-[#e3d2b8] bg-[#fdf8ef]/98 backdrop-blur-xl dark:border-[#3a3128] dark:bg-[#241f18]/98">
          <nav className="mx-auto max-w-7xl px-6 py-4 flex flex-col gap-1" aria-label="التنقل المحمول">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="px-4 py-3 rounded-xl font-sub font-bold text-[#4a3626] hover:bg-[#f0e4cf] dark:text-[#f0e4cf] dark:hover:bg-[#33291f]"
              >
                {l.label}
              </Link>
            ))}
            <div className="mt-2 flex gap-2 border-t border-[#e3d2b8] pt-3 dark:border-[#3a3128]">
              {user ? (
                <>
                  <Link href="/dashboard" onClick={() => setOpen(false)} className="flex-1 inline-flex items-center justify-center rounded-xl border-2 border-[#c8a477] py-2.5 font-sub font-bold text-[#765238] dark:border-[#3a3128] dark:text-[#e0c38d]">لوحة التحكم</Link>
                  <Link href="/dashboard/profile" onClick={() => setOpen(false)} className="flex-1 inline-flex items-center justify-center rounded-xl border-2 border-[#8a6a34] bg-gradient-to-b from-[#e2bb6d] to-[#d6a84f] py-2.5 font-sub font-bold text-[#2c2416]">حسابي</Link>
                </>
              ) : (
                <>
                  <Link href="/login" onClick={() => setOpen(false)} className="flex-1 inline-flex items-center justify-center rounded-xl border-2 border-[#c8a477] py-2.5 font-sub font-bold text-[#765238] dark:border-[#3a3128] dark:text-[#e0c38d]">دخول</Link>
                  <Link href="/register" onClick={() => setOpen(false)} className="flex-1 inline-flex items-center justify-center rounded-xl border-2 border-[#8a6a34] bg-gradient-to-b from-[#e2bb6d] to-[#d6a84f] py-2.5 font-sub font-bold text-[#2c2416]">ابدأ</Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </div>
  );
}
