import { NextRequest, NextResponse } from "next/server";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import crypto from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { plans, payments, notifications } from "@/db/schema";
import { getSessionUser, audit } from "@/lib/auth";
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES, rateLimit } from "@/lib/utils";
import { clean } from "@/lib/validate";

const UPLOADS = process.env.PRIVATE_UPLOADS_DIR || join(process.cwd(), "private", "uploads");

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  if (!rateLimit(`payment:${user.id}`, 4, 60_000).ok) {
    return NextResponse.json({ error: "محاولات كثيرة جدًا" }, { status: 429 });
  }
  let form: FormData;
  try { form = await req.formData(); } catch { return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 }); }

  const planSlug = (form.get("planSlug") as string) ?? "";
  const note = clean((form.get("note") as string) ?? "", 400);
  const receipt = form.get("receipt");

  const [plan] = await db.select().from(plans).where(eq(plans.slug, planSlug)).limit(1);
  if (!plan) return NextResponse.json({ error: "الباقة غير موجودة" }, { status: 400 });
  if (plan.priceCents === 0) return NextResponse.json({ error: "الباقات المجانية لا تحتاج دفعًا" }, { status: 400 });

  let receiptUrl: string | null = null;
  if (receipt instanceof File && receipt.size > 0) {
    if (!ALLOWED_IMAGE_TYPES.includes(receipt.type)) return NextResponse.json({ error: "نوع الإيصال غير مدعوم" }, { status: 400 });
    if (receipt.size > MAX_IMAGE_BYTES) return NextResponse.json({ error: "حجم الإيصال أكبر من 5MB" }, { status: 400 });
    const ext = receipt.type.split("/")[1]?.replace("jpeg", "jpg") ?? "jpg";
    const filename = `receipt-${crypto.randomBytes(8).toString("hex")}.${ext}`;
    const dir = join(UPLOADS, "receipts", user.id);
    await mkdir(dir, { recursive: true });
    await writeFile(join(dir, filename), Buffer.from(await receipt.arrayBuffer()));
    receiptUrl = `receipts/${user.id}/${filename}`; // not publicly served — admin-only
  }

  const [row] = await db
    .insert(payments)
    .values({
      userId: user.id,
      planId: plan.id,
      amountCents: plan.priceCents,
      currency: plan.currency,
      status: "pending",
      receiptUrl,
      note: note || null,
    })
    .returning();

  await audit(user.id, "payment.create", "payment", row.id, { amount: plan.priceCents, currency: plan.currency });
  await db.insert(notifications).values({
    userId: user.id,
    type: "payment",
    title: "تم استلام طلبك",
    body: `طلبك على باقة ${plan.name} قيد المراجعة.`,
    link: "/dashboard/subscription",
  }).catch(() => {});

  return NextResponse.json({ ok: true, id: row.id });
}

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  const rows = await db.select().from(payments).where(eq(payments.userId, user.id)).orderBy(payments.createdAt);
  return NextResponse.json({ ok: true, payments: rows.reverse() });
}
