import { NextRequest, NextResponse } from "next/server";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { familyMembers, memorials } from "@/db/schema";
import { getSessionUser, audit } from "@/lib/auth";
import { validName, clean, parseDate } from "@/lib/validate";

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
  if (!validName(d.name)) return NextResponse.json({ error: "الاسم مطلوب" }, { status: 400 });

  const [member] = await db
    .insert(familyMembers)
    .values({
      memorialId: row.id,
      name: clean(d.name, 200),
      gender: d.gender === "female" ? "female" : "male",
      relationship: clean(d.relationship, 60) || null,
      birthDate: parseDate(d.birthDate),
      deathDate: parseDate(d.deathDate),
      generation: Math.max(1, Math.min(6, parseInt(String(d.generation), 10) || 1)),
      parentId: typeof d.parentId === "string" ? d.parentId : null,
      isLiving: Boolean(d.isLiving),
    })
    .returning();
  await audit(user.id, "memorial.family_added", "family_member", member.id);
  return NextResponse.json({ ok: true, member });
}
