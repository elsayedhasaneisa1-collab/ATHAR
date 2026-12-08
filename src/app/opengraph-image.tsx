import { ImageResponse } from "next/og";
import { ogFonts, OG_SIZE, OG_PALETTE } from "@/lib/og";

export const alt = "ATHAR — أَثَر | لأن بعض الآثار لا تغيب";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%", height: "100%", display: "flex", position: "relative",
        background: "linear-gradient(160deg, #f8ecd8 0%, #f0d7a6 55%, #dfae6d 100%)",
        direction: "rtl", overflow: "hidden",
      }}
    >
      {/* sun */}
      <div style={{ position: "absolute", top: "-16%", left: "50%", width: 470, height: 470, borderRadius: "50%", background: "radial-gradient(circle, #fde7b8 0%, #e8bd6f 60%, #d6a84f 100%)", border: "5px solid #765238", boxShadow: "0 0 120px 40px rgba(247,217,143,0.6)" }} />
      {/* dunes */}
      <svg viewBox="0 0 1200 620" xmlns="http://www.w3.org/2000/svg" style={{ position: "absolute", bottom: 0, left: 0, width: "100%", height: 340 }} preserveAspectRatio="xMidYMax slice">
        <path d="M-100 120 C 220 60 430 120 640 130 C 850 140 1060 80 1300 130 L1300 340 L-100 340 Z" fill="#e3b378" />
        <path d="M-100 190 C 160 130 420 190 700 175 C 940 160 1120 200 1300 170 L1300 340 L-100 340 Z" fill="#a96e3f" />
        <path d="M-100 260 C 180 205 520 270 780 235 C 1000 210 1180 260 1300 230 L1300 340 L-100 340 Z" fill="#4c3323" />
      </svg>
      {/* palm left */}
      <svg viewBox="0 0 128 160" xmlns="http://www.w3.org/2000/svg" style={{ position: "absolute", bottom: -6, left: 26, width: 176, height: 220 }} fill="none">
        <path d="M64 152 C 60 100 60 70 66 34" stroke="#1d2818" strokeWidth="9" strokeLinecap="round" />
        <g transform="translate(66, 32)" stroke="#1d2818" strokeWidth="6.5" strokeLinecap="round" fill="none">
          <path d="M0 0 C -32 -26 -66 -22 -88 -6" /><path d="M0 0 C -16 -34 -46 -42 -74 -32" />
          <path d="M0 0 C 30 -26 64 -22 86 -8" /><path d="M0 0 C 18 -32 46 -40 70 -30" />
          <path d="M0 0 C -6 -32 -28 -46 -52 -40" />
        </g>
      </svg>
      {/* content */}
      <div style={{ position: "absolute", top: 36, right: 40, display: "flex", flexDirection: "column", gap: 6, alignItems: "flex-end" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, background: "rgba(44,33,20,0.35)", border: "1.5px solid rgba(246,235,221,0.35)", borderRadius: 18, padding: "10px 18px", backdropFilter: "blur(4px)" }}>
          <svg viewBox="0 0 120 96" style={{ width: 54, height: 43 }} fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="84" cy="20" r="11" fill="#D6A84F" stroke="#765238" strokeWidth="2.5" />
            <path d="M44 88 C47 66 52 52 62 38" stroke="#354436" strokeWidth="4" strokeLinecap="round" fill="none" />
            <g stroke="#354436" strokeWidth="3.4" strokeLinecap="round" fill="none">
              <path d="M62 38 C54 30 44 30 38 34" /><path d="M62 38 C64 28 72 22 80 22" /><path d="M62 38 C70 36 78 38 84 44" /><path d="M62 38 C56 36 48 40 46 46" /><path d="M62 38 C60 44 58 50 50 54" />
            </g>
            <path d="M8 64 C22 56 38 56 56 66 C74 56 92 56 112 64 L112 82 C92 74 74 74 56 84 C38 74 22 74 8 82 Z" fill="#F6EBDD" stroke="#765238" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M56 66 L56 84" stroke="#765238" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", lineHeight: 1.05 }}>
            <span style={{ fontFamily: "Cinzel", fontWeight: 700, letterSpacing: "0.3em", fontSize: 22, color: "#F6EBDD" }}>ATHAR</span>
            <span style={{ fontFamily: "Alexandria", fontWeight: 800, fontSize: 26, color: "#D6A84F" }}>أَثَر</span>
          </div>
        </div>
      </div>
      {/* headline */}
      <div style={{ position: "absolute", top: 118, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, textAlign: "center", padding: "0 64px" }}>
        <div style={{ fontFamily: "Alexandria", fontWeight: 800, fontSize: 86, lineHeight: 1.12, color: "#2c2316", textShadow: "0 3px 18px rgba(246,235,221,0.7)" }}>
          بعض الحكايات<br />تستحق أن تبقى
        </div>
        <div style={{ fontFamily: "IBM Plex Sans Arabic", fontWeight: 400, fontSize: 27, color: "#4a3626", maxWidth: 760 }}>
          مساحة تحفظ سيرة من نحب، وتجمع الذكريات التي لا تنتهي.
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 8 }}>
          <div style={{ width: 54, height: 3, background: "#765238" }} />
          <div style={{ fontFamily: "Tajawal", fontWeight: 800, fontSize: 26, color: "#765238" }}>لأن بعض الآثار لا تغيب</div>
          <div style={{ width: 54, height: 3, background: "#765238" }} />
        </div>
      </div>
      {/* bottom strip */}
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, display: "flex", justifyContent: "space-between", alignItems: "center", padding: "18px 40px 16px 40px", background: "rgba(38,29,20,0.82)" }}>
        <div style={{ fontFamily: "IBM Plex Sans Arabic", fontSize: 17, color: "#e8d3ae" }}>صفة تذكارية رقمية · لعائلتك</div>
        <div style={{ fontFamily: "Cinzel", fontSize: 15, letterSpacing: "0.32em", color: "#d6a84f" }}>ATHAR · أَثَر</div>
      </div>
    </div>,
    { ...OG_SIZE, fonts: ogFonts() }
  );
}
