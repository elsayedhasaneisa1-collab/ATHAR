import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { plans } from "@/db/schema";
import { getSessionUser, audit } from "@/lib/auth";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  if (user.role !== "admin" && user.role !== "superadmin") return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  const { id } = await params;
  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 }); }
  const d = (body ?? {}) as Record<string, unknown>;
  const patch: Record<string, unknown> = { updatedAt: new Date() };
  if (d.priceCents !== undefined) {
    const cents = Math.max(0, Math.min(10_000_00, Number(d.priceCents)));
    patch.priceCents = Math.round(cents);
  }
  if (d.isActive !== undefined) patch.isActive = Boolean(d.isActive);
  if (d.name !== undefined && typeof d.name === "string" && d.name.trim().length >= 2) patch.name = d.name.trim();
  if (d.tagline !== undefined && typeof d.tagline === "string") patch.tagline = d.tagline.trim().slice(0, 200);
  await db.update(plans).set(patch).where(eq(plans.id, id));
  await audit(user.id, "plans.update", "plan", id);
  return NextResponse.json({ ok: true });
}
