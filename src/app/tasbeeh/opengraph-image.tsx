import { ImageResponse } from "next/og";
import { ogFonts, OG_SIZE } from "@/lib/og";
import { LegoSectionCard } from "@/lib/og-card";

export const alt = "ATHAR — السبحة";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(<LegoSectionCard title="السبحة" subtitle="عداد أذكار تفاعلي — يُحفظ تلقائيًا ويعمل دون اتصال." kicker="أذكار · راحة · حضور" />, { ...OG_SIZE, fonts: ogFonts() });
}
