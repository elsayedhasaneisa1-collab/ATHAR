import { MetadataRoute } from "next";
import { and, isNull, eq, desc } from "drizzle-orm";
import { db } from "@/db";
import { memorials } from "@/db/schema";
import { absUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const publicMemorials = await db
    .select({ slug: memorials.slug, updatedAt: memorials.updatedAt })
    .from(memorials)
    .where(and(eq(memorials.privacy, "public"), isNull(memorials.deletedAt)))
    .orderBy(desc(memorials.updatedAt))
    .limit(1000);

  const staticPages = [
    "", "/explore", "/about", "/contact", "/pricing", "/quran", "/tasbeeh", "/terms", "/privacy",
  ].map((path) => ({
    url: absUrl(path),
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1.0 : 0.7,
  }));

  const memorialPages = publicMemorials.map((m) => ({
    url: absUrl(`/memorial/${m.slug}`),
    lastModified: m.updatedAt,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  return [...staticPages, ...memorialPages];
}
