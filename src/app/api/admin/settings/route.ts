import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { settings } from "@/db/schema";
import { getSessionUser, audit } from "@/lib/auth";
import { clean } from "@/lib/validate";

const ALLOWED_KEYS = new Set(["payment_wallets", "og_default_title", "og_default_description"]);

export async function PATCH(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  if (user.role !== "admin" && user.role !== "superadmin") return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 }); }
  const { key, value } = (body ?? {}) as Record<string, unknown>;
  if (typeof key !== "string" || !ALLOWED_KEYS.has(key)) return NextResponse.json({ error: "المفتاح غير مسموح" }, { status: 400 });
  if (typeof value !== "string" || value.length > 4000) return NextResponse.json({ error: "القيمة غير صالحة" }, { status: 400 });

  await db.insert(settings).values({ key, value, updatedAt: new Date() }).onConflictDoUpdate({ target: settings.key, set: { value, updatedAt: new Date() } });
  await audit(user.id, "settings.update", "setting", key);
  return NextResponse.json({ ok: true });
}

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  if (user.role !== "admin" && user.role !== "superadmin") return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  const rows = await db.select().from(settings);
  return NextResponse.json({ ok: true, settings: rows });
}
