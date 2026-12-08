import { NextRequest, NextResponse } from "next/server";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { memorials, photos, memories, timelineEvents, familyMembers, wishes } from "@/db/schema";
import { getSessionUser, audit } from "@/lib/auth";
import { clean, parseDate, validName } from "@/lib/validate";

type Params = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, { params }: Params) {
  const { id } = await params;
  const user = await getSessionUser();
  const [row] = await db.select().from(memorials).where(and(eq(memorials.id, id), isNull(memorials.deletedAt))).limit(1);
  if (!row) return NextResponse.json({ error: "غير موجود" }, { status: 404 });

  const isOwner = user?.id === row.ownerId || user?.role === "admin" || user?.role === "superadmin";
  if (!isOwner && row.privacy === "private") {
    return NextResponse.json({ error: "غير موجود" }, { status: 404 });
  }

  const [photosRows, memoriesRows, timelineRows, familyRows, wishesRows] = await Promise.all([
    db.select().from(photos).where(eq(photos.memorialId, row.id)).orderBy(photos.sortOrder),
    db.select().from(memories).where(eq(memories.memorialId, row.id)).orderBy(memories.sortOrder),
    db.select().from(timelineEvents).where(eq(timelineEvents.memorialId, row.id)).orderBy(timelineEvents.sortOrder),
    db.select().from(familyMembers).where(eq(familyMembers.memorialId, row.id)),
    db.select().from(wishes).where(and(eq(wishes.memorialId, row.id), eq(wishes.approved, true))).orderBy(wishes.createdAt),
  ]);

  return NextResponse.json({
    ok: true,
    memorial: {
      ...row,
      photos: isOwner || row.privacy !== "private" ? photosRows : [],
      memories: isOwner || row.privacy !== "private" ? memoriesRows : memoriesRows.slice(0, 3),
      timeline: timelineRows,
      familyMembers: isOwner ? familyRows : familyRows.filter((m) => !m.isLiving).slice(0, 20),
      wishes: wishesRows,
      privacy: row.privacy,
      isOwner,
    },
  });
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const { id } = await params;
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  const [row] = await db.select().from(memorials).where(and(eq(memorials.id, id), isNull(memorials.deletedAt))).limit(1);
  if (!row) return NextResponse.json({ error: "غير موجود" }, { status: 404 });
  if (row.ownerId !== user.id && user.role !== "admin" && user.role !== "superadmin") {
    return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  }

  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 }); }
  const d = (body ?? {}) as Record<string, unknown>;
  const patch: Record<string, unknown> = {};

  if (d.fullName !== undefined) { if (!validName(d.fullName)) return NextResponse.json({ error: "الاسم مطلوب" }, { status: 400 }); patch.fullName = clean(d.fullName, 200); }
  if (d.preferredName !== undefined) patch.preferredName = clean(d.preferredName, 120) || null;
  if (d.birthDate !== undefined) patch.birthDate = parseDate(d.birthDate);
  if (d.deathDate !== undefined) patch.deathDate = parseDate(d.deathDate);
  if (d.shortBio !== undefined) patch.shortBio = clean(d.shortBio, 400) || null;
  if (d.biography !== undefined) patch.biography = clean(d.biography, 10000) || null;
  if (d.story !== undefined) patch.story = clean(d.story, 10000) || null;
  if (d.traits !== undefined) patch.traits = Array.isArray(d.traits) ? d.traits.filter((t) => typeof t === "string").map((t) => clean(t as string, 40)).slice(0, 12) : [];
  if (d.hobbies !== undefined) patch.hobbies = clean(d.hobbies, 2000) || null;
  if (d.favoriteQuote !== undefined) patch.favoriteQuote = clean(d.favoriteQuote, 600) || null;
  if (d.achievements !== undefined) patch.achievements = clean(d.achievements, 4000) || null;
  if (d.memorialPhrase !== undefined) patch.memorialPhrase = clean(d.memorialPhrase, 200) || null;
  if (d.template !== undefined && ["sunset", "palm", "book", "dune"].includes(d.template as string)) patch.template = d.template;
  if (d.privacy !== undefined && ["public", "unlisted", "private"].includes(d.privacy as string)) {
    patch.privacy = d.privacy;
    if (d.privacy !== row.privacy) await audit(user.id, "memorial.privacy_change", "memorial", row.id, { from: row.privacy, to: d.privacy });
  }
  if (d.sectionPrivacy !== undefined && typeof d.sectionPrivacy === "object" && d.sectionPrivacy !== null) {
    patch.sectionPrivacy = d.sectionPrivacy as Record<string, "public" | "unlisted" | "private">;
  }
  if (d.customOgTitle !== undefined) patch.customOgTitle = clean(d.customOgTitle, 200) || null;
  if (d.customOgDescription !== undefined) patch.customOgDescription = clean(d.customOgDescription, 400) || null;
  if (d.ogImageOverride !== undefined) patch.ogImageOverride = clean(d.ogImageOverride, 400) || null;

  if (Object.keys(patch).length === 0) return NextResponse.json({ error: "لا شيء للتحديث" }, { status: 400 });

  await db.update(memorials).set({ ...patch, updatedAt: new Date() }).where(eq(memorials.id, row.id));
  if (d.fullName !== undefined) await audit(user.id, "memorial.update", "memorial", row.id, { fields: Object.keys(patch) });

  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const { id } = await params;
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  const [row] = await db.select().from(memorials).where(eq(memorials.id, id)).limit(1);
  if (!row) return NextResponse.json({ error: "غير موجود" }, { status: 404 });
  if (row.ownerId !== user.id) return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  await db.update(memorials).set({ deletedAt: new Date() }).where(eq(memorials.id, row.id));
  await audit(user.id, "memorial.delete", "memorial", row.id);
  return NextResponse.json({ ok: true });
}
