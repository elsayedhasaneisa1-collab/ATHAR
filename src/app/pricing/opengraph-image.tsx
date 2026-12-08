import { ImageResponse } from "next/og";
import { ogFonts, OG_SIZE } from "@/lib/og";
import { LegoSectionCard } from "@/lib/og-card";

export const alt = "ATHAR — الباقات";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(<LegoSectionCard title="اختر باقة تناسب إرثك" subtitle="مجانية أو بترقية يدوية — تُراجَع الإيصالات قبل التفعيل." kicker="باقات · اشتراكات · مشرفون" />, { ...OG_SIZE, fonts: ogFonts() });
}
