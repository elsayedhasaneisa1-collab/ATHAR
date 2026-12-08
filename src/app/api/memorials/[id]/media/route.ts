import { NextRequest, NextResponse } from "next/server";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import crypto from "node:crypto";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { memorials, photos } from "@/db/schema";
import { getSessionUser, audit } from "@/lib/auth";
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES } from "@/lib/utils";
import { clean } from "@/lib/validate";

const UPLOADS = process.env.PRIVATE_UPLOADS_DIR || join(process.cwd(), "private", "uploads");

const EXT_BY_TYPE: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

function safeName(name: string): string {
  const base = name.replace(/\.[^.]+$/, "").replace(/[^\w-]+/g, "-").slice(0, 40) || "photo";
  return `${base}-${crypto.randomBytes(6).toString("hex")}`;
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const [row] = await db.select().from(memorials).where(and(eq(memorials.id, id), isNull(memorials.deletedAt))).limit(1);
  if (!row) return NextResponse.json({ error: "غير موجود" }, { status: 404 });
  if (row.ownerId !== user.id) return NextResponse.json({ error: "غير مصرح" }, { status: 403 });

  let form: FormData;
  try { form = await req.formData(); } catch { return NextResponse.json({ error: "صيغة غير صالحة" }, { status: 400 }); }

  // Photo gallery upload
  const file = form.get("file");
  const kind = (form.get("kind") as string) || "photo";
  if (!(file instanceof File)) return NextResponse.json({ error: "اختر ملفًا" }, { status: 400 });
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) return NextResponse.json({ error: "نوع الملف غير مدعوم" }, { status: 400 });
  if (file.size > MAX_IMAGE_BYTES) return NextResponse.json({ error: "حجم الملف أكبر من 5MB" }, { status: 400 });

  const ext = EXT_BY_TYPE[file.type];
  const filename = `${safeName(file.name)}.${ext}`;
  const dir = join(UPLOADS, "memorials", row.id);
  await mkdir(dir, { recursive: true });
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(join(dir, filename), buffer);

  const url = `/api/media/${row.id}/${filename}`;
  const caption = clean((form.get("caption") as string) ?? "", 300);
  const isPublic = (form.get("isPublic") as string) !== "false";

  if (kind === "profile") {
    await db.update(memorials).set({ profileImage: url }).where(eq(memorials.id, row.id));
  } else if (kind === "cover") {
    await db.update(memorials).set({ coverImage: url }).where(eq(memorials.id, row.id));
  } else {
    await db.insert(photos).values({
      memorialId: row.id,
      url,
      caption: caption || null,
      isPublic,
      sortOrder: Date.now() % 100000,
    });
  }
  await audit(user.id, "memorial.upload", "memorial", row.id, { kind, bytes: buffer.length });
  return NextResponse.json({ ok: true, url, filename });
}
