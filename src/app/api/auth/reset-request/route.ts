import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users, passwordResetTokens } from "@/db/schema";
import { newResetToken, audit } from "@/lib/auth";
import { validEmail } from "@/lib/validate";
import { rateLimit } from "@/lib/utils";

/**
 * Password reset: no SMTP is configured in this environment, so the reset
 * link is logged from the server (never exposed in the response). The UI
 * always returns a neutral response to avoid user enumeration.
 */
export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!rateLimit(`reset:${ip}`, 5, 60_000).ok) {
    return NextResponse.json({ error: "محاولات كثيرة جدًا، حاول بعد قليل" }, { status: 429 });
  }
  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 }); }
  const { email } = (body ?? {}) as Record<string, unknown>;
  if (!validEmail(email)) return NextResponse.json({ ok: true });

  const [user] = await db.select({ id: users.id }).from(users).where(eq(users.email, email.trim().toLowerCase())).limit(1);
  if (!user) return NextResponse.json({ ok: true });

  const { token, tokenHash, expiresAt } = newResetToken();
  await db.insert(passwordResetTokens).values({ userId: user.id, tokenHash, expiresAt });
  await audit(user.id, "user.reset_requested", "user", user.id);

  // In production, send email with the reset link. Kept out of the response.
  console.info(`[reset] reset link for user ${user.id}: /reset-password?token=${token}`);
  return NextResponse.json({ ok: true });
}
