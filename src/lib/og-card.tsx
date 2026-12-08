import { ogFonts } from "@/lib/og";

interface Props { title: string; subtitle: string; kicker?: string }

export function LegoSectionCard({ title, subtitle, kicker = "ATHAR — أَثَر" }: Props) {
  return (
    <div
      style={{
        width: "100%", height: "100%", display: "flex", position: "relative",
        background: "linear-gradient(160deg, #f8ecd8 0%, #f0d7a6 55%, #e0b274 100%)",
        direction: "rtl", overflow: "hidden",
      }}
    >
      <div style={{ position: "absolute", top: "-18%", left: "50%", width: 380, height: 380, borderRadius: "50%", background: "radial-gradient(circle, #fde7b8 0%, #e8bd6f 60%, #d6a84f 100%)", border: "4px solid #765238" }} />
      <svg viewBox="0 0 1200 620" xmlns="http://www.w3.org/2000/svg" style={{ position: "absolute", bottom: 0, left: 0, width: "100%", height: 290 }} preserveAspectRatio="xMidYMax slice">
        <path d="M-100 130 C 220 60 430 120 640 130 C 850 140 1060 80 1300 130 L1300 290 L-100 290 Z" fill="#e3b378" />
        <path d="M-100 200 C 160 140 420 200 700 185 C 940 170 1120 210 1300 180 L1300 290 L-100 290 Z" fill="#a96e3f" />
        <path d="M-100 255 C 180 210 520 270 780 235 C 1000 210 1180 260 1300 230 L1300 290 L-100 290 Z" fill="#4c3323" />
      </svg>
      <div style={{ position: "absolute", top: 36, right: 40, display: "flex", alignItems: "center", gap: 12, background: "rgba(44,33,20,0.4)", border: "1.5px solid rgba(246,235,221,0.4)", borderRadius: 16, padding: "10px 16px" }}>
        <span style={{ fontFamily: "Cinzel", fontWeight: 700, letterSpacing: "0.28em", fontSize: 20, color: "#F6EBDD" }}>ATHAR</span>
      </div>
      <div style={{ position: "absolute", top: 118, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, textAlign: "center", padding: "0 60px" }}>
        <div style={{ fontFamily: "IBM Plex Sans Arabic", fontWeight: 400, fontSize: 22, color: "#765238", letterSpacing: "0.05em" }}>{kicker}</div>
        <div style={{ fontFamily: "Alexandria", fontWeight: 800, fontSize: 62, lineHeight: 1.18, color: "#2c2316", maxWidth: 920 }}>{title}</div>
        <div style={{ fontFamily: "IBM Plex Sans Arabic", fontWeight: 400, fontSize: 27, lineHeight: 1.75, color: "#4a3626", maxWidth: 760 }}>{subtitle}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 44, height: 3, background: "#765238" }} />
          <div style={{ fontFamily: "Tajawal", fontWeight: 800, fontSize: 22, color: "#765238" }}>لأن بعض الآثار لا تغيب</div>
          <div style={{ width: 44, height: 3, background: "#765238" }} />
        </div>
      </div>
    </div>
  );
}
