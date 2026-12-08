import {
  pgTable,
  uuid,
  text,
  varchar,
  integer,
  boolean,
  timestamp,
  jsonb,
  pgEnum,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// ── Enums ──────────────────────────────────────────────────────────────────
export const roleEnum = pgEnum("role", ["user", "admin", "superadmin"]);
export const genderEnum = pgEnum("gender", ["male", "female"]);
export const privacyEnum = pgEnum("privacy", ["public", "unlisted", "private"]);
export const sectionPrivacyEnum = pgEnum("section_privacy", ["public", "unlisted", "private"]);
export const planStatusEnum = pgEnum("plan_status", ["pending", "active", "expired", "cancelled"]);
export const paymentStatusEnum = pgEnum("payment_status", ["pending", "approved", "rejected"]);
export const memorialTemplateEnum = pgEnum("memorial_template", [
  "sunset",
  "palm",
  "book",
  "dune",
]);

// ── Users & Auth ───────────────────────────────────────────────────────────
export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    email: varchar("email", { length: 320 }).notNull().unique(),
    passwordHash: text("password_hash").notNull(),
    name: varchar("name", { length: 200 }).notNull(),
    role: roleEnum("role").notNull().default("user"),
    avatarUrl: text("avatar_url"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
  },
  (t) => [index("users_email_idx").on(t.email)]
);

export const sessions = pgTable(
  "sessions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    tokenHash: varchar("token_hash", { length: 128 }).notNull().unique(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("sessions_user_idx").on(t.userId)]
);

export const passwordResetTokens = pgTable("password_reset_tokens", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  tokenHash: varchar("token_hash", { length: 128 }).notNull().unique(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  usedAt: timestamp("used_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// ── Memorials ──────────────────────────────────────────────────────────────
export const memorials = pgTable(
  "memorials",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    ownerId: uuid("owner_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    slug: varchar("slug", { length: 220 }).notNull().unique(),
    fullName: varchar("full_name", { length: 200 }).notNull(),
    preferredName: varchar("preferred_name", { length: 120 }),
    gender: genderEnum("gender").notNull().default("male"),
    birthDate: varchar("birth_date", { length: 10 }),
    deathDate: varchar("death_date", { length: 10 }),
    shortBio: varchar("short_bio", { length: 400 }),
    biography: text("biography"),
    story: text("story"),
    traits: jsonb("traits").$type<string[]>().default([]),
    hobbies: text("hobbies"),
    favoriteQuote: text("favorite_quote"),
    achievements: text("achievements"),
    memorialPhrase: varchar("memorial_phrase", { length: 200 }),
    template: memorialTemplateEnum("template").notNull().default("sunset"),
    privacy: privacyEnum("privacy").notNull().default("public"),
    sectionPrivacy: jsonb("section_privacy").$type<Record<string, "public" | "unlisted" | "private">>().default({}),
    profileImage: text("profile_image"),
    coverImage: text("cover_image"),
    customOgTitle: varchar("custom_og_title", { length: 200 }),
    customOgDescription: varchar("custom_og_description", { length: 400 }),
    ogImageOverride: text("og_image_override"),
    views: integer("views").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (t) => [
    index("memorials_owner_idx").on(t.ownerId),
    index("memorials_privacy_idx").on(t.privacy),
    index("memorials_slug_idx").on(t.slug),
  ]
);

export const timelineEvents = pgTable("timeline_events", {
  id: uuid("id").primaryKey().defaultRandom(),
  memorialId: uuid("memorial_id")
    .notNull()
    .references(() => memorials.id, { onDelete: "cascade" }),
  year: varchar("year", { length: 40 }).notNull(),
  title: varchar("title", { length: 200 }).notNull(),
  text: text("text"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const memories = pgTable("memories", {
  id: uuid("id").primaryKey().defaultRandom(),
  memorialId: uuid("memorial_id")
    .notNull()
    .references(() => memorials.id, { onDelete: "cascade" }),
  type: varchar("type", { length: 30 }).notNull().default("memory"), // memory | quote | love_letter
  text: text("text").notNull(),
  authorName: varchar("author_name", { length: 200 }),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const photos = pgTable("photos", {
  id: uuid("id").primaryKey().defaultRandom(),
  memorialId: uuid("memorial_id")
    .notNull()
    .references(() => memorials.id, { onDelete: "cascade" }),
  url: text("url").notNull(),
  caption: varchar("caption", { length: 300 }),
  isPublic: boolean("is_public").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const wishes = pgTable("wishes", {
  id: uuid("id").primaryKey().defaultRandom(),
  memorialId: uuid("memorial_id")
    .notNull()
    .references(() => memorials.id, { onDelete: "cascade" }),
  authorName: varchar("author_name", { length: 200 }).notNull(),
  authorEmail: varchar("author_email", { length: 320 }),
  text: text("text").notNull(),
  approved: boolean("approved").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// ── Family tree ────────────────────────────────────────────────────────────
export const familyMembers = pgTable("family_members", {
  id: uuid("id").primaryKey().defaultRandom(),
  memorialId: uuid("memorial_id")
    .notNull()
    .references(() => memorials.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 200 }).notNull(),
  gender: genderEnum("gender").notNull().default("male"),
  relationship: varchar("relationship", { length: 60 }),
  birthDate: varchar("birth_date", { length: 10 }),
  deathDate: varchar("death_date", { length: 10 }),
  generation: integer("generation").notNull().default(1),
  parentId: uuid("parent_id"),
  photo: text("photo"),
  isLiving: boolean("is_living").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const familyTrees = pgTable("family_trees", {
  id: uuid("id").primaryKey().defaultRandom(),
  ownerId: uuid("owner_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  memorialId: uuid("memorial_id").references(() => memorials.id, { onDelete: "set null" }),
  title: varchar("title", { length: 200 }).notNull(),
  privacy: privacyEnum("privacy").notNull().default("private"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// ── Archive ────────────────────────────────────────────────────────────────
export const archives = pgTable("archives", {
  id: uuid("id").primaryKey().defaultRandom(),
  ownerId: uuid("owner_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 200 }).notNull(),
  description: varchar("description", { length: 500 }),
  privacy: privacyEnum("privacy").notNull().default("unlisted"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const archiveItems = pgTable("archive_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  archiveId: uuid("archive_id")
    .notNull()
    .references(() => archives.id, { onDelete: "cascade" }),
  type: varchar("type", { length: 40 }).notNull().default("note"), // note | date | document | memory
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description"),
  dateLabel: varchar("date_label", { length: 60 }),
  url: text("url"),
  text: text("text"),
  isApproved: boolean("is_approved").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// ── Plans / subscriptions / payments ───────────────────────────────────────
export const plans = pgTable("plans", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 60 }).notNull(),
  slug: varchar("slug", { length: 60 }).notNull().unique(),
  tagline: varchar("tagline", { length: 200 }),
  priceCents: integer("price_cents").notNull().default(0),
  currency: varchar("currency", { length: 10 }).notNull().default("SAR"),
  billingPeriod: varchar("billing_period", { length: 30 }).notNull().default("monthly"),
  limits: jsonb("limits").$type<Record<string, number>>().notNull(),
  features: jsonb("features").$type<string[]>().notNull().default([]),
  isActive: boolean("is_active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const subscriptions = pgTable("subscriptions", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  planId: uuid("plan_id")
    .notNull()
    .references(() => plans.id, { onDelete: "restrict" }),
  status: planStatusEnum("status").notNull().default("pending"),
  startsAt: timestamp("starts_at", { withTimezone: true }),
  endsAt: timestamp("ends_at", { withTimezone: true }),
  gracePeriodEnds: timestamp("grace_period_ends", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const payments = pgTable("payments", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  planId: uuid("plan_id")
    .notNull()
    .references(() => plans.id, { onDelete: "restrict" }),
  amountCents: integer("amount_cents").notNull(),
  currency: varchar("currency", { length: 10 }).notNull().default("SAR"),
  status: paymentStatusEnum("status").notNull().default("pending"),
  receiptUrl: text("receipt_url"),
  note: text("note"),
  reviewedBy: uuid("reviewed_by").references(() => users.id, { onDelete: "set null" }),
  reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// ── Notifications ──────────────────────────────────────────────────────────
export const notifications = pgTable("notifications", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  type: varchar("type", { length: 60 }).notNull().default("general"),
  title: varchar("title", { length: 200 }).notNull(),
  body: varchar("body", { length: 500 }),
  link: varchar("link", { length: 400 }),
  readAt: timestamp("read_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// ── Audit logs ─────────────────────────────────────────────────────────────
export const auditLogs = pgTable("audit_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  actorId: uuid("actor_id").references(() => users.id, { onDelete: "set null" }),
  action: varchar("action", { length: 120 }).notNull(),
  entityType: varchar("entity_type", { length: 60 }),
  entityId: varchar("entity_id", { length: 120 }),
  metadata: jsonb("metadata").$type<Record<string, unknown>>().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// ── Global settings (OG, social links, share types) ────────────────────────
export const settings = pgTable("settings", {
  key: varchar("key", { length: 80 }).primaryKey(),
  value: text("value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const socialLinks = pgTable("social_links", {
  id: uuid("id").primaryKey().defaultRandom(),
  platform: varchar("platform", { length: 40 }).notNull(),
  url: varchar("url", { length: 400 }).notNull(),
  label: varchar("label", { length: 80 }),
  isActive: boolean("is_active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
});

// ── Reports (moderation) ───────────────────────────────────────────────────
export const reports = pgTable("reports", {
  id: uuid("id").primaryKey().defaultRandom(),
  reporterId: uuid("reporter_id").references(() => users.id, { onDelete: "set null" }),
  targetType: varchar("target_type", { length: 40 }).notNull(), // memorial | wish | message
  targetId: varchar("target_id", { length: 120 }).notNull(),
  reason: varchar("reason", { length: 400 }).notNull(),
  status: varchar("status", { length: 30 }).notNull().default("open"), // open | reviewed | dismissed
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// ── Relations ──────────────────────────────────────────────────────────────
export const usersRelations = relations(users, ({ many }) => ({
  memorials: many(memorials),
  subscriptions: many(subscriptions),
  payments: many(payments),
  notifications: many(notifications),
  familyTrees: many(familyTrees),
  archives: many(archives),
}));

export const memorialsRelations = relations(memorials, ({ one, many }) => ({
  owner: one(users, { fields: [memorials.ownerId], references: [users.id] }),
  photos: many(photos),
  memories: many(memories),
  timelineEvents: many(timelineEvents),
  wishes: many(wishes),
  familyMembers: many(familyMembers),
}));

export const photosRelations = relations(photos, ({ one }) => ({
  memorial: one(memorials, { fields: [photos.memorialId], references: [memorials.id] }),
}));

export const wishesRelations = relations(wishes, ({ one }) => ({
  memorial: one(memorials, { fields: [wishes.memorialId], references: [memorials.id] }),
}));

export const familyTreesRelations = relations(familyTrees, ({ one }) => ({
  owner: one(users, { fields: [familyTrees.ownerId], references: [users.id] }),
  memorial: one(memorials, { fields: [familyTrees.memorialId], references: [memorials.id] }),
}));

export const archivesRelations = relations(archives, ({ one, many }) => ({
  owner: one(users, { fields: [archives.ownerId], references: [users.id] }),
  items: many(archiveItems),
}));

export const archiveItemsRelations = relations(archiveItems, ({ one }) => ({
  archive: one(archives, { fields: [archiveItems.archiveId], references: [archives.id] }),
}));

export const plansRelations = relations(plans, ({ many }) => ({
  subscriptions: many(subscriptions),
  payments: many(payments),
}));

export const subscriptionsRelations = relations(subscriptions, ({ one }) => ({
  user: one(users, { fields: [subscriptions.userId], references: [users.id] }),
  plan: one(plans, { fields: [subscriptions.planId], references: [plans.id] }),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  user: one(users, { fields: [payments.userId], references: [users.id] }),
  plan: one(plans, { fields: [payments.planId], references: [plans.id] }),
  reviewer: one(users, { fields: [payments.reviewedBy], references: [users.id] }),
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, { fields: [notifications.userId], references: [users.id] }),
}));

export const auditLogsRelations = relations(auditLogs, ({ one }) => ({
  actor: one(users, { fields: [auditLogs.actorId], references: [users.id] }),
}));
