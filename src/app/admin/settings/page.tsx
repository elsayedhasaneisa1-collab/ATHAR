import type { Metadata } from "next";
import { db } from "@/db";
import { settings } from "@/db/schema";
import { eq } from "drizzle-orm";
import { AdminShell } from "@/components/admin-shell";
import { SettingsForm } from "@/components/settings-form";

export const metadata: Metadata = { title: "الإعدادات", robots: { index: false, follow: false } };

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const rows = await db.select().from(settings).where(eq(settings.key, "payment_wallets"));
  const walletsRaw = rows[0]?.value;
  let wallets: Array<{ label: string; number: string }> = [];
  try { wallets = walletsRaw ? JSON.parse(walletsRaw) : []; } catch { wallets = []; }

  return (
    <AdminShell title="الإعدادات">
      <SettingsForm wallets={wallets} />
    </AdminShell>
  );
}
