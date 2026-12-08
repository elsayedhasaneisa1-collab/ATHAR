import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { archives } from "@/db/schema";
import { getSessionUser, audit } from "@/lib/auth";
import { clean } from "@/lib/validate";
import { rateLimit } from "@/lib/utils";

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  if (!rateLimit(`archive:${user.id}`, 5, 60_000).ok) return NextResponse.json({ error: "محاولات كثيرة" }, { status: 429 });
  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 }); }
  const { title, description, privacy } = (body ?? {}) as Record<string, unknown>;
  const t = clean(title, 200);
  if (t.length < 2) return NextResponse.json({ error: "العنوان مطلوب" }, { status: 400 });
  const [row] = await db.insert(archives).values({
    ownerId: user.id,
    title: t,
    description: clean(description, 500) || null,
    privacy: privacy === "public" ? "public" : privacy === "private" ? "private" : "unlisted",
  }).returning();
  await audit(user.id, "archive.create", "archive", row.id);
  return NextResponse.json({ ok: true, id: row.id });
}

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  const rows = await db.select().from(archives).where(eq(archives.ownerId, user.id));
  return NextResponse.json({ ok: true, archives: rows });
}
