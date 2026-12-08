import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { memorials } from "@/db/schema";
import { ogFonts, OG_SIZE } from "@/lib/og";

export const alt = "صفحة تذكارية — ATHAR";
export const size = OG_SIZE;
export const contentType = "image/png";
export const dynamic = "force-dynamic";
export const revalidate = 300; // cache + refresh periodically

const UPLOADS = process.env.PRIVATE_UPLOADS_DIR || join(process.cwd(), "private", "uploads");

async function profileDataUri(memorialId: string, imageUrl: string | null): Promise<string | null> {
  if (!imageUrl) return null;
  try {
    const filename = imageUrl.split("/").pop();
    if (!filename || !/^[\w.-]+$/.test(filename)) return null;
    const buf = await readFile(join(UPLOADS, "memorials", memorialId, filename));
    const ext = filename.split(".").pop()?.toLowerCase();
    const mime = ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : ext === "avif" ? "image/avif" : "image/jpeg";
    return `data:${mime};base64,${buf.toString("base64")}`;
  } catch { return null; }
}

function shortYear(d: string | null): string | null {
  if (!d) return null;
  const y = d.slice(0, 4);
  return /^\d{4}$/.test(y) ? y : null;
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [row] = await db.select().from(memorials).where(and(eq(memorials.slug, slug), isNull(memorials.deletedAt))).limit(1);

  // Deleted → generic card (no data leakage)
  if (!row) {
    return new ImageResponse(<Card title="ATHAR — أَثَر" subtitle="لأن بعض الآثار لا تغيب" />, { ...OG_SIZE, fonts: ogFonts() });
  }

  const isPrivate = row.privacy === "private";
  const isPublic = row.privacy === "public";
  const title = isPrivate ? "صفحة تذكارية خاصة" : (row.customOgTitle?.trim() || row.fullName);
  const description = isPrivate
    ? "صفحة تذكارية خاصة — خاص بالمتوفى وأهلها"
    : (row.customOgDescription?.trim() || row.shortBio || "حكاية إنسان، وذكريات لا تغيب.");
  const birthYear = isPrivate ? null : shortYear(row.birthDate);
  const deathYear = isPrivate ? null : shortYear(row.deathDate);
  const img = isPublic ? await profileDataUri(row.id, row.profileImage) : null;

  return new ImageResponse(
    <div
      style={{
        width: "100%", height: "100%", display: "flex", position: "relative",
        background: "linear-gradient(160deg, #f8ecd8 0%, #f0d7a6 55%, #e0b274 100%)",
        direction: "rtl", overflow: "hidden",
      }}
    >
      {/* sun */}
      <div style={{ position: "absolute", top: "-18%", left: "50%", width: 380, height: 380, borderRadius: "50%", background: "radial-gradient(circle, #fde7b8 0%, #e8bd6f 60%, #d6a84f 100%)", border: "4px solid #765238" }} />
      {/* dunes */}
      <svg viewBox="0 0 1200 620" xmlns="http://www.w3.org/2000/svg" style={{ position: "absolute", bottom: 0, left: 0, width: "100%", height: 290 }} preserveAspectRatio="xMidYMax slice">
        <path d="M-100 120 C 220 60 430 120 640 130 C 850 140 1060 80 1300 130 L1300 290 L-100 290 Z" fill="#e3b378" />
        <path d="M-100 190 C 160 130 420 190 700 175 C 940 160 1120 200 1300 170 L1300 290 L-100 290 Z" fill="#a96e3f" />
        <path d="M-100 245 C 180 200 520 260 780 230 C 1000 205 1180 250 1300 225 L1300 290 L-100 290 Z" fill="#4c3323" />
      </svg>

      {/* logo */}
      <div style={{ position: "absolute", top: 28, right: 36, display: "flex", alignItems: "center", gap: 14, background: "rgba(44,33,20,0.4)", border: "1.5px solid rgba(246,235,221,0.4)", borderRadius: 16, padding: "10px 18px" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", lineHeight: 1.05 }}>
          <span style={{ fontFamily: "Cinzel", fontWeight: 700, letterSpacing: "0.28em", fontSize: 20, color: "#F6EBDD" }}>ATHAR</span>
          <span style={{ fontFamily: "Alexandria", fontWeight: 800, fontSize: 24, color: "#D6A84F" }}>أَثَر</span>
        </div>
      </div>

      <div style={{ position: "absolute", top: 34, left: 0, right: 36, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, textAlign: "center", paddingTop: 6 }}>
        {/* portrait */}
        {img ? (
          <img src={img} alt="" width={150} height={150} style={{ borderRadius: 26, objectFit: "cover", border: "4px solid #D6A84F", boxShadow: "0 8px 34px rgba(44,32,20,0.45)" }} />
        ) : (
          <div style={{ width: 150, height: 150, borderRadius: 26, border: "4px solid #D6A84F", display: "flex", alignItems: "center", justifyContent: "center", background: "#F6EBDD", boxShadow: "0 8px 34px rgba(44,32,20,0.4)" }}>
            <span style={{ fontFamily: "Alexandria", fontWeight: 800, fontSize: 64, color: "#765238" }}>{title.charAt(0)}</span>
          </div>
        )}
        <div style={{ fontFamily: "Alexandria", fontWeight: 800, fontSize: 58, lineHeight: 1.14, color: "#2c2316", textShadow: "0 2px 12px rgba(246,235,221,0.8)", maxWidth: 760 }}>
          {title}
        </div>
        {birthYear || deathYear ? (
          <div style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: "Tajawal", fontWeight: 800, fontSize: 28, color: "#765238" }}>
            <span>{birthYear ?? "—"}</span>
            <span style={{ color: "#B96F49", fontSize: 22 }}>·</span>
            <span>{deathYear ?? "—"}</span>
          </div>
        ) : null}
        <div style={{ fontFamily: "IBM Plex Sans Arabic", fontSize: 25, fontWeight: 400, lineHeight: 1.7, color: "#4a3626", maxWidth: 780 }}>
          {description.length > 130 ? description.slice(0, 130) + "…" : description}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 4 }}>
          <div style={{ width: 44, height: 3, background: "#765238" }} />
          <div style={{ fontFamily: "Tajawal", fontWeight: 800, fontSize: 21, color: "#765238" }}>لأن بعض الآثار لا تغيب</div>
          <div style={{ width: 44, height: 3, background: "#765238" }} />
        </div>
      </div>
    </div>,
    { ...OG_SIZE, fonts: ogFonts() }
  );
}

function Card({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "linear-gradient(160deg, #f8ecd8 0%, #f0d7a6 55%, #e0b274 100%)", direction: "rtl", gap: 18 }}>
      <div style={{ fontFamily: "Cinzel", fontWeight: 700, fontSize: 34, letterSpacing: "0.3em", color: "#765238" }}>ATHAR</div>
      <div style={{ fontFamily: "Alexandria", fontWeight: 800, fontSize: 52, color: "#2c2316" }}>{title}</div>
      <div style={{ fontFamily: "IBM Plex Sans Arabic", fontSize: 26, color: "#4a3626" }}>{subtitle}</div>
    </div>
  );
}
