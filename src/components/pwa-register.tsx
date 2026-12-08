"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { cn } from "@/lib/utils";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

/** Registers the service worker + shows install prompt (dismissible). */
export function PwaRegister() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
      setVisible(true);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  if (!visible || !deferred) return null;

  return (
    <div
      role="dialog"
      aria-label="تثبيت التطبيق"
      className="fixed bottom-6 left-4 right-4 sm:left-6 sm:right-auto sm:w-96 z-50 rounded-2xl border-2 border-[#8a6a34] bg-gradient-to-b from-[#fdf6ea] to-[#f3e2c6] p-4 shadow-[0_20px_60px_-15px_rgba(72,48,24,0.5)] dark:from-[#2c2419] dark:to-[#241e15] dark:border-[#d6a84f]/40"
    >
      <div className="flex items-start gap-3">
        <span className="inline-flex w-11 h-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-b from-[#e2bb6d] to-[#c8963a] text-[#2c2416]">
          <Download className="w-5 h-5" />
        </span>
        <div className="flex-1 min-w-0">
          <p className="font-sub font-bold text-[#3a2c1c] dark:text-[#f0e4cf]">ثبّت أَثَر على جهازك</p>
          <p className="mt-0.5 text-xs leading-5 text-[#6b4b2e] dark:text-[#c4b091]">وصول أسرع للذكريات والصفحات، وتشغيل offline.</p>
          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={async () => {
                await deferred.prompt();
                await deferred.userChoice;
                setVisible(false);
                setDeferred(null);
              }}
              className={cn("px-4 py-2 rounded-xl bg-gradient-to-b from-[#e2bb6d] to-[#d6a84f] border-2 border-[#8a6a34] text-[#2c2416] text-sm font-sub font-bold")}
            >
              تثبيت
            </button>
            <button
              type="button"
              onClick={() => setVisible(false)}
              aria-label="إغلاق"
              className="px-3 py-2 text-sm font-sub font-bold text-[#765238] hover:bg-[#ead9bd] rounded-xl transition-colors dark:text-[#e0c38d] dark:hover:bg-[#33291f]"
            >
              لاحقًا
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
