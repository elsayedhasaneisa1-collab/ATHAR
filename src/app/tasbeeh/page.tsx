import type { Metadata } from "next";
import { Tasbeeh } from "@/components/tasbeeh";

export const metadata: Metadata = {
  title: "السبحة",
  description: "سبحة تفاعلية: عداد أذكار بصري، محفوظ تلقائيًا، يعمل بدون اتصال، بمرونة الوضع الليلي.",
  alternates: { canonical: "/tasbeeh" },
  openGraph: { title: "السبحة", description: "صحتك الرقمية للذكر.", url: "/tasbeeh", type: "website" },
};

export default function TasbeehPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12">
      <Tasbeeh />
    </div>
  );
}
