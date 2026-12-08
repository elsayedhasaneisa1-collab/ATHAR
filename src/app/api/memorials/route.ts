import { NextRequest, NextResponse } from "next/server";
import { and, eq, isNull, count } from "drizzle-orm";
import { db } from "@/db";
import { memorials, users } from "@/db/schema";
import { requireUser, getSessionUser, audit } from "@/lib/auth";
import { getUserPlan, limitCheck } from "@/lib/plans";
import { slugify } from "@/lib/utils";
import { clean, parseDate, validName } from "@/lib/validate";

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const { plan } = await getUserPlan(user.id);
  const [{ c }] = await db.select({ c: count() }).from(memorials).where(and(eq(memorials.ownerId, user.id), isNull(memorials.deletedAt)));
  if (!limitCheck(plan, "memorials", c as number)) {
    return NextResponse.json({ error: `الباقة الحالية تسمح بـ${plan.limits.memorials} صفحات` }, { status: 403 });
  }

  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 }); }
  const { gender, fullName, preferredName } = (body ?? {}) as Record<string, unknown>;

  if (!validName(fullName)) return NextResponse.json({ error: "الاسم مطلوب" }, { status: 400 });
  if (!["male", "female"].includes(gender as string)) return NextResponse.json({ error: "اختر الجنس" }, { status: 400 });

  const name = clean(fullName, 200);
  const slug = slugify(name, "mem");
  const [row] = await db
    .insert(memorials)
    .values({
      ownerId: user.id,
      slug,
      fullName: name,
      preferredName: clean(preferredName, 120) || null,
      gender: gender as "male" | "female",
      birthDate: parseDate((body as Record<string, unknown>).birthDate),
      deathDate: parseDate((body as Record<string, unknown>).deathDate),
      shortBio: clean((body as Record<string, unknown>).shortBio, 400) || null,
      biography: clean((body as Record<string, unknown>).biography, 10000) || null,
      story: clean((body as Record<string, unknown>).story, 10000) || null,
      traits: Array.isArray((body as Record<string, unknown>).traits)
        ? ((body as Record<string, unknown>).traits as unknown[]).filter((t) => typeof t === "string").map((t) => clean(t as string, 40)).filter(Boolean).slice(0, 12)
        : [],
      hobbies: clean((body as Record<string, unknown>).hobbies, 2000) || null,
      favoriteQuote: clean((body as Record<string, unknown>).favoriteQuote, 600) || null,
      achievements: clean((body as Record<string, unknown>).achievements, 4000) || null,
      memorialPhrase: clean((body as Record<string, unknown>).memorialPhrase, 200) || null,
      template: ((body as Record<string, unknown>).template as "sunset" | "palm" | "book" | "dune") ?? "sunset",
      privacy: ((body as Record<string, unknown>).privacy as "public" | "unlisted" | "private") ?? "public",
    })
    .returning();

  await audit(user.id, "memorial.create", "memorial", row.id, { slug: row.slug });

  return NextResponse.json({ ok: true, id: row.id, slug: row.slug, privacy: row.privacy });
}

export async function GET(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  const rows = await db
    .select()
    .from(memorials)
    .where(and(eq(memorials.ownerId, user.id), isNull(memorials.deletedAt)))
    .orderBy(memorials.createdAt);
  return NextResponse.json({ ok: true, memorials: rows });
}
