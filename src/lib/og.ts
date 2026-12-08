import { readFileSync } from "node:fs";
import { join } from "node:path";

export interface OgFont {
  name: string;
  data: Buffer;
  weight: 400 | 600 | 700 | 800;
  style: "normal";
}

function loadFont(file: string, name: string, weight: 400 | 600 | 700 | 800): OgFont {
  try {
    return { name, data: readFileSync(join(process.cwd(), "public", "fonts", file)), weight, style: "normal" };
  } catch {
    return { name, data: Buffer.alloc(0), weight, style: "normal" } as OgFont;
  }
}

export function ogFonts(): OgFont[] {
  return [
    loadFont("alexandria-800.ttf", "Alexandria", 800),
    loadFont("ibmplex-arabic-400.ttf", "IBM Plex Sans Arabic", 400),
    loadFont("manrope-400.ttf", "Manrope", 400),
    loadFont("cinzel-700.ttf", "Cinzel", 700),
    loadFont("tajawal-800.ttf", "Tajawal", 800),
    loadFont("readex-pro-700.ttf", "Readex Pro", 700),
  ].filter((f) => f.data.length > 0);
}

export const OG_SIZE = { width: 1200, height: 630 };

export function baseOgStyle() {
  return {
    width: "100%",
    height: "100%",
    display: "flex",
    position: "relative" as const,
    background: "linear-gradient(160deg, #f8ecd8 0%, #f2ddba 45%, #e3c294 100%)",
    fontFamily: "Alexandria",
    direction: "rtl" as const,
  };
}

export const OG_PALETTE = { gold: "#D6A84F", ivory: "#F6EBDD", brown: "#765238", terracotta: "#B96F49", night: "#29251F", palm: "#354436" };
