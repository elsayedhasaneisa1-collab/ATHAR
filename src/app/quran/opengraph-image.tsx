import { ImageResponse } from "next/og";
import { ogFonts, OG_SIZE } from "@/lib/og";
import { LegoSectionCard } from "@/lib/og-card";

export const alt = "ATHAR — القرآن الكريم";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(<LegoSectionCard title="القرآن الكريم" subtitle="اقرأ السور آيةً بآية — حالة الدرس محفوظة على جهازك معي." kicker="قراءة · تلاوة · أذكار" />, { ...OG_SIZE, fonts: ogFonts() });
}
