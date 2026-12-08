"use client";

import { Facebook, MessageCircle, Send, X as XIcon, Link2, Share2 } from "lucide-react";
import { useState } from "react";

interface ShareBarProps { title: string; text: string; url: string }

export function ShareBar({ title, text, url }: ShareBarProps) {
  const [copied, setCopied] = useState(false);
  const textEncoded = () => encodeURIComponent(text);
  const urlEncoded = () => encodeURIComponent(url);

  const share = (platform: string) => {
    const t = textEncoded();
    const u = urlEncoded();
    const map: Record<string, string> = {
      whatsapp: `https://wa.me/?text=${t}%20${u}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${u}`,
      telegram: `https://t.me/share/url?url=${u}&text=${t}`,
      x: `https://twitter.com/intent/tweet?text=${t}&url=${u}`,
    };
    if (platform === "native") {
      if (navigator.share) navigator.share({ title, text, url }).catch(() => {});
      return;
    }
    if (platform === "copy") {
      navigator.clipboard?.writeText(url).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); }).catch(() => {});
      return;
    }
    window.open(map[platform], "_blank", "width=640,height=560");
  };

  const items = [
    { id: "whatsapp", label: "واتساب", icon: MessageCircle, bg: "bg-[#25d366]", fg: "text-white" },
    { id: "facebook", label: "فيسبوك", icon: Facebook, bg: "bg-[#1877f2]", fg: "text-white" },
    { id: "telegram", label: "تيليغرام", icon: Send, bg: "bg-[#229ed9]", fg: "text-white" },
    { id: "x", label: "إكس", icon: XIcon, bg: "bg-[#2c2416]", fg: "text-white" },
    { id: "copy", label: copied ? "تم النسخ!" : "نسخ الرابط", icon: Link2, bg: "bg-[#fdf6ea]", fg: "text-[#765238]" },
    { id: "native", label: "مشاركة", icon: Share2, bg: "bg-[#d6a84f]", fg: "text-[#2c2416]" },
  ];

  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {items.map((i) => (
        <button
          key={i.id}
          type="button"
          onClick={() => share(i.id)}
          aria-label={i.label}
          title={i.label}
          className={`u-tip pressable inline-flex h-11 w-11 items-center justify-center rounded-xl border-2 border-[#765238]/15 ${i.bg} ${i.fg} shadow-[0_4px_10px_-4px_rgba(44,32,20,0.4)] transition-transform hover:-translate-y-0.5`}
        >
          <span className="tip-bubble">{i.label}</span>
          <i.icon className="w-5 h-5" />
        </button>
      ))}
    </div>
  );
}
