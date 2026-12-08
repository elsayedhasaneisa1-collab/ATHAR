import Link from "next/link";
import { Logo } from "@/components/logo";
import { DesertScene } from "@/components/desert-scene";
import { PalmMark } from "@/components/desert-scene";
import type { ReactNode } from "react";

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="relative grid min-h-[calc(100vh-4rem)] lg:grid-cols-2 overflow-hidden">
      {/* visual side */}
      <aside className="relative hidden lg:flex flex-col justify-between p-12 bg-gradient-to-br from-[#241c12] via-[#33241a] to-[#1a150e] text-[#f6ebdd] overflow-hidden">
        <div className="relative z-10">
          <Logo mono className="text-[#f6ebdd]" />
        </div>
        <div className="relative z-10 my-auto max-w-md">
          <PalmMark className="w-14 h-14 text-[#d6a84f]" />
          <h2 className="mt-6 font-display font-extrabold text-3xl leading-snug">بعض الحكايات<br />تستحق أن تبقى</h2>
          <p className="mt-4 text-sm leading-7 text-[#c4b091]">
            مساحة تحفظ سيرة من نحب، وتجمع الذكريات التي لا تنتهي، وتُنقل للأجيال القادمة.
          </p>
        </div>
        <div className="relative z-10 text-xs text-[#8a6a4a]">ATHAR — أَثَر · لأن بعض الآثار لا تغيب</div>
        <div className="absolute inset-x-0 bottom-0 h-[46%]"><DesertScene /></div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#1c160e]/85 via-transparent to-transparent" />
      </aside>

      {/* form side */}
      <div className="relative flex items-center justify-center px-4 sm:px-10 py-12 bg-[#F6EBDD] paper-texture dark:bg-[#1e1a13]">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex justify-center mb-6"><Logo /></div>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-[#3a2c1c] dark:text-[#f6ebdd]">{title}</h1>
          <p className="mt-2 text-sm leading-7 text-[#6b4b2e] dark:text-[#c4b091]">{subtitle}</p>
          <div className="mt-8">{children}</div>
          {footer ? <div className="mt-8 border-t border-[#e3d2b8] dark:border-[#3a3128] pt-6">{footer}</div> : null}
        </div>
      </div>
    </div>
  );
}

export function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-sub font-bold text-[#4a3626] dark:text-[#ead9bd]">{label}</span>
      {children}
      {error ? <span className="mt-1.5 block text-xs font-sub font-bold text-[#b4553d]">{error}</span> : null}
    </label>
  );
}
