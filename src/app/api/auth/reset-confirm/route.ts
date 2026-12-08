import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { eq, and, gt, isNull } from "drizzle-orm";
import { db } from "@/db";
import { passwordResetTokens, users, sessions } from "@/db/schema";
import { hashPassword, audit } from "@/lib/auth";
import { validPassword } from "@/lib/validate";
import { rateLimit } from "@/lib/utils";

export async function POST(req: NextRequest) {
  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 }); }
  const { token, password } = (body ?? {}) as Record<string, unknown>;
  if (typeof token !== "string" || token.length < 20) return NextResponse.json({ error: "رابط غير صالح" }, { status: 400 });
  if (!validPassword(password)) return NextResponse.json({ error: "كلمة المرور يجب أن تكون 8 أحرف على الأقل" }, { status: 400 });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!rateLimit(`reset-confirm:${ip}`, 10, 60_000).ok) {
    return NextResponse.json({ error: "محاولات كثيرة جدًا" }, { status: 429 });
  }

  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  const [row] = await db
    .select()
    .from(passwordResetTokens)
    .where(and(eq(passwordResetTokens.tokenHash, tokenHash), isNull(passwordResetTokens.usedAt), gt(passwordResetTokens.expiresAt, new Date())))
    .limit(1);
  if (!row) return NextResponse.json({ error: "الرابط غير صالح أو منتهي الصلاحية" }, { status: 400 });

  await db.update(users).set({ passwordHash: hashPassword(password as string) }).where(eq(users.id, row.userId));
  await db.update(passwordResetTokens).set({ usedAt: new Date() }).where(eq(passwordResetTokens.id, row.id));
  await db.delete(sessions).where(eq(sessions.userId, row.userId)); // force re-login everywhere
  await audit(row.userId, "user.password_reset", "user", row.userId);

  return NextResponse.json({ ok: true });
}
