import { ImageResponse } from "next/og";
import { ogFonts, OG_SIZE } from "@/lib/og";
import { LegoSectionCard } from "@/lib/og-card";

export const alt = "ATHAR — استكشف الحكايات";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(<LegoSectionCard title="اكتشف الحكايات التي تستحق أن تبقى" subtitle="صفحات تذكارية عامة مبنية بحبّ — استكشف قصص عائلتك وأحبائك." kicker="سيرة · ذكريات · إرث" />, { ...OG_SIZE, fonts: ogFonts() });
}
