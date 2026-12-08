import { NextResponse } from "next/server";
import { destroySession, getSessionUser, audit } from "@/lib/auth";

export async function POST() {
  const user = await getSessionUser();
  if (user) await audit(user.id, "user.logout", "user", user.id);
  await destroySession();
  return NextResponse.json({ ok: true });
}
