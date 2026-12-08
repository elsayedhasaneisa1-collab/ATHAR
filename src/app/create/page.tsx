import type { Metadata } from "next";
import CreateFlow from "@/components/create-flow";

export const metadata: Metadata = {
  title: "إنشاء صفحة تذكارية",
  description: "سجّل سيرة من نحب في خطوات واضحة وخصوصية كاملة.",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <CreateFlow />;
}
