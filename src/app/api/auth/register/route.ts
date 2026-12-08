import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { hashPassword, createSession, audit } from "@/lib/auth";
import { validEmail, validPassword, validName } from "@/lib/validate";
import { rateLimit } from "@/lib/utils";

export async function POST(req: NextRequest) {
  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 }); }
  const { email, password, name } = (body ?? {}) as Record<string, unknown>;

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const rl = rateLimit(`register:${ip}`, 5, 60_000);
  if (!rl.ok) return NextResponse.json({ error: "محاولات كثيرة جدًا، حاول بعد قليل" }, { status: 429 });

  if (!validName(name)) return NextResponse.json({ error: "الاسم مطلوب (2–120 حرف)" }, { status: 400 });
  if (!validEmail(email)) return NextResponse.json({ error: "البريد الإلكتروني غير صالح" }, { status: 400 });
  if (!validPassword(password)) return NextResponse.json({ error: "كلمة المرور يجب أن تكون 8 أحرف على الأقل" }, { status: 400 });

  const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, email.trim().toLowerCase())).limit(1);
  if (existing.length) return NextResponse.json({ error: "يوجد مستخدم بهذا البريد بالفعل" }, { status: 409 });

  const id = cryptoRandomUUID();
  const passwordHash = hashPassword(password as string);
  await db.insert(users).values({
    id,
    email: email.trim().toLowerCase(),
    passwordHash,
    name: (name as string).trim(),
    role: "user",
  });

  await audit(id, "user.register", "user", id);
  await createSession(id);

  return NextResponse.json({ ok: true, user: { id, name: (name as string).trim(), email: email.trim().toLowerCase() } });
}

function cryptoRandomUUID(): string {
  return crypto.randomUUID();
}
