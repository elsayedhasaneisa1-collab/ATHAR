import { NextRequest, NextResponse } from "next/server";
import { and, eq, isNull, count } from "drizzle-orm";
import { db } from "@/db";
import { memories as _memories, wishes, memorials, notifications } from "@/db/schema";
import { getSessionUser, audit } from "@/lib/auth";
import { clean } from "@/lib/validate";
import { rateLimit } from "@/lib/utils";

/** Public wish/message submission to a memorial — moderated by the owner before publishing. */
export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!rateLimit(`wish:${ip}`, 5, 60_000).ok) {
    return NextResponse.json({ error: "محاولات كثيرة جدًا، حاول لاحقًا" }, { status: 429 });
  }
  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 }); }
  const { memorialId, authorName, text, authorEmail } = (body ?? {}) as Record<string, unknown>;
  if (typeof memorialId !== "string") return NextResponse.json({ error: "غير موجود" }, { status: 404 });
  const auth = await getSessionUser();
  const name = clean(authorName, 200) || auth?.name || "";
  const msg = clean(text, 1200);
  if (name.length < 2) return NextResponse.json({ error: "الاسم مطلوب" }, { status: 400 });
  if (msg.length < 2) return NextResponse.json({ error: "اكتب رسالة قصيرة" }, { status: 400 });

  const [row] = await db.select().from(memorials).where(and(eq(memorials.id, memorialId), isNull(memorials.deletedAt))).limit(1);
  if (!row || row.privacy === "private") return NextResponse.json({ error: "غير موجود" }, { status: 404 });

  const [w] = await db
    .insert(wishes)
    .values({
      memorialId: row.id,
      authorName: name,
      authorEmail: typeof authorEmail === "string" ? clean(authorEmail, 320) : null,
      text: msg,
      approved: false, // contributions are always reviewed by the owner before publishing
    })
    .returning();

  // Notify the owner
  await db.insert(notifications).values({
    userId: row.ownerId,
    type: "wish",
    title: "رسالة جديدة",
    body: `${name} كتب رسالة على: ${row.fullName}`,
    link: `/dashboard/memorials/${row.id}`,
  });
  await audit(auth?.id ?? null, "wish.submit", "wish", w.id);
  return NextResponse.json({ ok: true });
}
