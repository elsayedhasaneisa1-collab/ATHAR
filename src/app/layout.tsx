import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ThemeScript } from "@/components/theme-script";
import { SiteHeader, SiteFooter } from "@/components/site-chrome";
import { PwaRegister } from "@/components/pwa-register";
import { baseUrl } from "@/lib/utils";

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl()),
  title: {
    default: "ATHAR — أَثَر | لأن بعض الآثار لا تغيب",
    template: "%s | ATHAR — أَثَر",
  },
  description:
    "مساحة تحفظ سيرة من نحب، وتجمع الذكريات التي لا تنتهي. صفحات تذكارية رقمية راقية لعائلتك.",
  applicationName: "ATHAR — أَثَر",
  authors: [{ name: "ATHAR" }],
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    locale: "ar_SA",
    siteName: "ATHAR — أَثَر",
    title: "ATHAR — أَثَر | لأن بعض الآثار لا تغيب",
    description: "مساحة تحفظ سيرة من نحب، وتجمع الذكريات التي لا تنتهي.",
    url: baseUrl(),
  },
  twitter: {
    card: "summary_large_image",
    title: "ATHAR — أَثَر",
    description: "مساحة تحفظ سيرة من نحب، وتجمع الذكريات التي لا تنتهي.",
  },
  icons: {
    icon: "/icons/icon.svg",
    apple: "/icons/icon.svg",
    shortcut: "/icons/icon.svg",
  },
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#F6EBDD",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <ThemeScript />
      </head>
      <body className="min-h-screen flex flex-col bg-[#F6EBDD] text-[#2c2416] dark:bg-[#1e1a13] dark:text-[#f0e4cf]">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
        <PwaRegister />
      </body>
    </html>
  );
}
