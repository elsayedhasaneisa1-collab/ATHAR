import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { wishes, memorials } from "@/db/schema";
import { getSessionUser, audit } from "@/lib/auth";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const [w] = await db.select().from(wishes).where(eq(wishes.id, id)).limit(1);
  if (!w) return NextResponse.json({ error: "غير موجود" }, { status: 404 });
  const [mem] = await db.select().from(memorials).where(eq(memorials.id, w.memorialId)).limit(1);
  if (!mem || mem.ownerId !== user.id) return NextResponse.json({ error: "غير مصرح" }, { status: 403 });

  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 }); }
  const { approved } = (body ?? {}) as Record<string, unknown>;

  await db.update(wishes).set({ approved: Boolean(approved) }).where(eq(wishes.id, id));
  await audit(user.id, approved ? "wish.approve" : "wish.unapprove", "wish", id);
  return NextResponse.json({ ok: true });
}
