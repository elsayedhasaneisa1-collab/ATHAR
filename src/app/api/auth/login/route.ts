import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { verifyPassword, createSession, audit } from "@/lib/auth";
import { validEmail, validPassword } from "@/lib/validate";
import { rateLimit } from "@/lib/utils";

export async function POST(req: NextRequest) {
  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 }); }
  const { email, password } = (body ?? {}) as Record<string, unknown>;

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const rl = rateLimit(`login:${ip}`, 8, 60_000);
  if (!rl.ok) return NextResponse.json({ error: "محاولات كثيرة جدًا، حاول بعد قليل" }, { status: 429 });
  const rl2 = rateLimit(`login:${String(email).toLowerCase()}`, 5, 60_000);
  if (!rl2.ok) return NextResponse.json({ error: "محاولات كثيرة جدًا، حاول بعد قليل" }, { status: 429 });

  if (!validEmail(email) || !validPassword(password)) {
    return NextResponse.json({ error: "بيانات الدخول غير صحيحة" }, { status: 401 });
  }

  const [user] = await db.select().from(users).where(eq(users.email, email.trim().toLowerCase())).limit(1);
  if (!user || !verifyPassword(password as string, user.passwordHash)) {
    return NextResponse.json({ error: "بيانات الدخول غير صحيحة" }, { status: 401 });
  }

  await db.update(users).set({ lastLoginAt: new Date() }).where(eq(users.id, user.id));
  await audit(user.id, "user.login", "user", user.id);
  await createSession(user.id);

  return NextResponse.json({ ok: true, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
}
