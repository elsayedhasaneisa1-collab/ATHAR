import { NextRequest, NextResponse } from "next/server";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { memorials } from "@/db/schema";
import { getSessionUser } from "@/lib/auth";

const UPLOADS = process.env.PRIVATE_UPLOADS_DIR || join(process.cwd(), "private", "uploads");
const TYPES: Record<string, string> = {
  jpg: "image/jpeg", png: "image/png", webp: "image/webp", avif: "image/avif",
};

/** Serves memorial media files with privacy enforcement. Private/unlisted require ownership. */
export async function GET(_req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const [memorialId, filename] = path;
  if (!memorialId || !filename) return NextResponse.json({ error: "غير موجود" }, { status: 404 });
  if (!/^[0-9a-f-]{36}$/.test(memorialId)) return NextResponse.json({ error: "غير موجود" }, { status: 404 });
  if (filename !== filename.split("/").pop() || filename.includes("..") || !/^[\w.-]+$/.test(filename)) {
    return NextResponse.json({ error: "غير موجود" }, { status: 404 });
  }

  const [row] = await db.select().from(memorials).where(and(eq(memorials.id, memorialId), isNull(memorials.deletedAt))).limit(1);
  if (!row) return NextResponse.json({ error: "غير موجود" }, { status: 404 });

  const ext = filename.split(".").pop()?.toLowerCase() ?? "";
  const contentType = TYPES[ext];
  if (!contentType) return NextResponse.json({ error: "غير موجود" }, { status: 404 });

  const user = await getSessionUser();
  const isOwner = user?.id === row.ownerId || user?.role === "admin" || user?.role === "superadmin";
  if (row.privacy === "private" && !isOwner) {
    return NextResponse.json({ error: "غير موجود" }, { status: 404 });
  }

  try {
    const file = await readFile(join(UPLOADS, "memorials", row.id, filename));
    return new NextResponse(new Uint8Array(file), {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": row.privacy === "private" ? "private, no-store" : "public, max-age=86400",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json({ error: "الملف غير موجود" }, { status: 404 });
  }
}
