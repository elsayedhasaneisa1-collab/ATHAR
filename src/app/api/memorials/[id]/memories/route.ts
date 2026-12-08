import { NextRequest, NextResponse } from "next/server";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { memories, memorials } from "@/db/schema";
import { getSessionUser, audit } from "@/lib/auth";
import { clean } from "@/lib/validate";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  const [row] = await db.select().from(memorials).where(and(eq(memorials.id, id), isNull(memorials.deletedAt))).limit(1);
  if (!row) return NextResponse.json({ error: "غير موجود" }, { status: 404 });
  if (row.ownerId !== user.id) return NextResponse.json({ error: "غير مصرح" }, { status: 403 });

  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 }); }
  const d = (body ?? {}) as Record<string, unknown>;
  const text = clean(d.text, 4000);
  if (text.length < 2) return NextResponse.json({ error: "النص مطلوب" }, { status: 400 });

  const [mem] = await db
    .insert(memories)
    .values({
      memorialId: row.id,
      type: clean(d.type, 30) || "memory",
      text,
      authorName: clean(d.authorName, 200) || user.name,
      sortOrder: Date.now() % 100000,
    })
    .returning();
  await audit(user.id, "memorial.memory_added", "memorial", row.id);
  return NextResponse.json({ ok: true, memory: mem });
}
