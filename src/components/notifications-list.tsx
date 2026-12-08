"use client";

import Link from "next/link";
import { useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import { cn } from "@/lib/utils";

interface Notif { id: string; title: string; body: string; link: string; type: string; read: boolean; createdAt: string }

export function NotificationsList({ notifications }: { notifications: Notif[] }) {
  const [list, setList] = useState(notifications);

  const markRead = async (id: string) => {
    setList((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    await fetch("/api/dashboard/notifications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "read", id }),
    }).catch(() => {});
  };

  if (list.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[#d9c3a0] p-12 text-center">
        <Bell className="mx-auto h-10 w-10 text-[#c8a477]" />
        <p className="mt-3 font-sub font-bold text-[#3a2c1c] dark:text-[#f6ebdd]">لا توجد إشعارات بعد</p>
        <p className="mt-1 text-xs text-[#8a6a4a]">عندما تصلك رسالة أو موافقة ستظهر هنا.</p>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {list.map((n) => (
        <li key={n.id} className={cn("story-card p-4 flex items-start gap-3 transition-all", !n.read && "ring-1 ring-[#d6a84f]/60")}>
          <span className={cn("mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl", n.read ? "bg-[#f3e2c6] text-[#a68a68]" : "bg-gradient-to-b from-[#e2bb6d] to-[#d6a84f] text-[#2c2416]")}>
            <Bell className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <Link href={n.link || "#"} className="font-sub font-bold text-[#3a2c1c] dark:text-[#f6ebdd] hover:underline underline-offset-4 decoration-[#d6a84f]">{n.title}</Link>
            {n.body ? <p className="mt-1 text-sm text-[#6b4b2e] dark:text-[#c4b091] leading-6">{n.body}</p> : null}
            <p className="mt-1 text-[11px] text-[#8a6a4a]">{new Date(n.createdAt).toLocaleDateString("ar-SA", { year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" })}</p>
          </div>
          {!n.read && (
            <button type="button" onClick={() => markRead(n.id)} className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-[#d9c3a0] px-2.5 py-1.5 text-[11px] font-sub font-bold text-[#765238] hover:border-[#765238]" aria-label="تعليم كمقروء">
              <CheckCheck className="h-3.5 w-3.5" /> تم
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}
