import { NextRequest, NextResponse } from "next/server";
import { eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { notifications } from "@/db/schema";
import { getSessionUser } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  let action = "mark-all";
  const contentType = req.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    try { action = (await req.json()).action ?? "mark-all"; } catch {}
  } else {
    try { const fd = await req.formData(); action = String(fd.get("action") ?? "mark-all"); } catch {}
  }
  const now = new Date();
  if (action === "mark-all") {
    await db.update(notifications).set({ readAt: now }).where(eq(notifications.userId, user.id));
  }
  if (action === "read") {
    let data: { id?: string } = {};
    try { data = contentType.includes("application/json") ? await req.clone().json() : { id: undefined }; } catch { data = {}; }
    if (data.id) await db.update(notifications).set({ readAt: now }).where(eq(notifications.id, data.id));
  }
  return NextResponse.redirect(new URL("/dashboard/notifications", req.url), { status: 303 });
}
