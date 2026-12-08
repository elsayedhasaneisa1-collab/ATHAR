import { LandingEntrance, LandingBody } from "@/components/landing";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "ATHAR — أَثَر | لأن بعض الآثار لا تغيب",
  description:
    "مساحة تحفظ سيرة من نحب، وتجمع الذكريات التي لا تنتهي. شاهد صفحات التذكارية الجديدة واقترب منها.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "ATHAR — أَثَر | لأن بعض الآثار لا تغيب",
    description: "مساحة تحفظ سيرة من نحب، وتجمع الذكريات التي لا تنتهي.",
    url: "/",
    siteName: "ATHAR — أَثَر",
    type: "website",
    locale: "ar_SA",
  },
  twitter: {
    card: "summary_large_image",
    title: "ATHAR — أَثَر",
    description: "لأن بعض الآثار لا تغيب.",
  },
};

export default function HomePage() {
  return (
    <LandingEntrance>
      <LandingBody />
    </LandingEntrance>
  );
}
