import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getSessionUser, audit } from "@/lib/auth";
import { validName, clean } from "@/lib/validate";

export async function PATCH(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 }); }
  const { name } = (body ?? {}) as Record<string, unknown>;
  if (!validName(name)) return NextResponse.json({ error: "الاسم مطلوب (2–120 حرف)" }, { status: 400 });
  await db.update(users).set({ name: clean(name, 200), updatedAt: new Date() }).where(eq(users.id, user.id));
  await audit(user.id, "user.update_profile", "user", user.id);
  return NextResponse.json({ ok: true });
}
