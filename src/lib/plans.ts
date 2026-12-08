import { db } from "@/db";
import { plans, subscriptions } from "@/db/schema";
import { eq, and, desc, inArray } from "drizzle-orm";

export interface PlanShape {
  id: string;
  name: string;
  slug: string;
  tagline: string | null;
  priceCents: number;
  currency: string;
  billingPeriod: string;
  limits: Record<string, number>;
  features: string[];
  isActive: boolean;
  sortOrder: number;
}

export const PLAN_DEFAULTS = {
  free: {
    name: "مجاني",
    tagline: "لأول صفحة تذكارية",
    priceCents: 0,
    limits: {
      memorials: 1, photos: 10, storageMB: 50, texts: 1, videos: 0, audio: 2, familyMembers: 5, admins: 0, templates: 1, lengthDays: 0, graceDays: 0,
    },
    features: ["صفحة تذكارية واحدة", "حتى 10 صور", "قالب واحد", "علامة ATHAR"],
  },
  plus: {
    name: "بلس",
    tagline: "لعائلة تحتاج مزيدًا من المساحة",
    priceCents: 1900,
    limits: {
      memorials: 3, photos: 50, storageMB: 250, texts: 5, videos: 1, audio: 10, familyMembers: 25, admins: 1, templates: 4, lengthDays: 365, graceDays: 3,
    },
    features: ["حتى 3 صفحات", "50 صورة", "3 فيديوهات ومشغلات", "قوالب متعددة", "رسم الشجرة"],
  },
  premium: {
    name: "بريمير",
    tagline: "لعائلات تحفظ إرثًا كاملًا",
    priceCents: 4900,
    limits: {
      memorials: 8, photos: 200, storageMB: 1000, texts: 20, videos: 5, audio: 30, familyMembers: 60, admins: 3, templates: 4, lengthDays: 365, graceDays: 7,
    },
    features: ["حتى 8 صفحات", "200 صورة", "شجرة عائلية موسعة", "أرشيف عائلي", "إعدادات OG مخصصة"],
  },
  family: {
    name: "عائلة",
    tagline: "لكل أفراد العائلة في مكان واحد",
    priceCents: 9900,
    limits: {
      memorials: 20, photos: 500, storageMB: 4000, texts: 50, videos: 15, audio: 100, familyMembers: 200, admins: 10, templates: 4, lengthDays: 365, graceDays: 10,
    },
    features: ["حتى 20 صفحة", "شجرة لكل فروع العائلة", "أرشيف عائلي كامل", "10 مشرفين"],
  },
  lifetime: {
    name: "مدى الحياة",
    tagline: "استثمار واحد في الإرث",
    priceCents: 49900,
    limits: {
      memorials: 999, photos: 9999, storageMB: 50000, texts: 500, videos: 100, audio: 500, familyMembers: 9999, admins: 50, templates: 4, lengthDays: 3650, graceDays: 30,
    },
    features: ["صفحات غير محدودة تقريبًا", "كل الميزات دائمًا", "أولوية في التحديثات", "دعم مباشر"],
  },
} as const;

export function planLabel(slug: string): string {
  const map: Record<string, string> = { free: "مجاني", plus: "بلس", premium: "بريمير", family: "عائلة", lifetime: "مدى الحياة" };
  return map[slug] ?? slug;
}

export function formatPrice(cents: number, currency = "SAR"): string {
  if (cents === 0) return "مجاني";
  const amount = cents / 100;
  const formatted = new Intl.NumberFormat("ar-SA", { maximumFractionDigits: 0 }).format(amount);
  return `${formatted} ${currency}`;
}

export async function getPlans(): Promise<PlanShape[]> {
  return db.select().from(plans).where(eq(plans.isActive, true)).orderBy(plans.sortOrder);
}

export async function getPlanBySlug(slug: string): Promise<PlanShape | null> {
  const [plan] = await db.select().from(plans).where(eq(plans.slug, slug)).limit(1);
  return plan ?? null;
}

export async function getPlanById(id: string): Promise<PlanShape | null> {
  const [plan] = await db.select().from(plans).where(eq(plans.id, id)).limit(1);
  return plan ?? null;
}

/** Returns the user's active plan + limits. Falls back to Free. */
export async function getUserPlan(userId: string): Promise<{ plan: PlanShape; subscription: typeof import("@/db/schema").subscriptions.$inferSelect | null }> {
  const [sub] = await db
    .select()
    .from(subscriptions)
    .where(and(eq(subscriptions.userId, userId), eq(subscriptions.status, "active")))
    .orderBy(desc(subscriptions.createdAt))
    .limit(1);

  if (sub) {
    const plan = await getPlanById(sub.planId);
    if (plan) return { plan, subscription: sub };
  }
  const free = await getPlanBySlug("free");
  const fallback: PlanShape = free ?? {
    id: "free-default",
    name: "مجاني",
    slug: "free",
    tagline: null,
    priceCents: 0,
    currency: "SAR",
    billingPeriod: "monthly",
    limits: PLAN_DEFAULTS.free.limits as Record<string, number>,
    features: [...PLAN_DEFAULTS.free.features],
    isActive: true,
    sortOrder: 0,
  };
  return { plan: fallback, subscription: null };
}

export function limitCheck(plan: PlanShape, key: string, current: number): boolean {
  const max = plan.limits?.[key];
  if (max === undefined) return true;
  return current < max;
}

export function limitsText(plan: PlanShape): Array<{ label: string; value: string }> {
  const l = plan.limits;
  return [
    { label: "عدد الصفحات", value: String(l.memorials) },
    { label: "الصور", value: String(l.photos) },
    { label: "التخزين", value: `${l.storageMB} MB` },
    { label: "قوالب", value: String(l.templates) },
  ];
}
