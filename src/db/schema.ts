import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

// ─── Workspaces ─────────────────────────────────────────────────────────────
export const workspaces = sqliteTable("workspaces", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

// ─── Users ───────────────────────────────────────────────────────────────────
export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  workspaceId: text("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  role: text("role", { enum: ["lead", "member"] }).notNull().default("member"),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

// ─── Reset Campaigns ─────────────────────────────────────────────────────────
export const campaigns = sqliteTable("campaigns", {
  id: text("id").primaryKey(),
  workspaceId: text("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  phase: text("phase", {
    enum: ["idle", "preview", "paused", "completed"],
  })
    .notNull()
    .default("idle"),
  pauseDays: integer("pause_days").notNull().default(14),
  pauseEndsAt: integer("pause_ends_at", { mode: "timestamp" }),
  createdBy: text("created_by")
    .notNull()
    .references(() => users.id),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

// ─── Meetings ────────────────────────────────────────────────────────────────
export const meetings = sqliteTable("meetings", {
  id: text("id").primaryKey(),
  workspaceId: text("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  campaignId: text("campaign_id")
    .notNull()
    .references(() => campaigns.id, { onDelete: "cascade" }),
  externalEventId: text("external_event_id"),
  title: text("title").notNull(),
  originalMinutesPerWeek: real("original_minutes_per_week").notNull(),
  restoredMinutesPerWeek: real("restored_minutes_per_week"),
  attendeeCount: integer("attendee_count").notNull().default(1),
  status: text("status", {
    enum: [
      "active",
      "excluded",
      "paused",
      "pending_restore",
      "restored",
      "expired",
      "purged",
    ],
  })
    .notNull()
    .default("active"),
  expiresAt: integer("expires_at", { mode: "timestamp" }),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

// ─── Restore Requests ────────────────────────────────────────────────────────
export const restoreRequests = sqliteTable("restore_requests", {
  id: text("id").primaryKey(),
  workspaceId: text("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  meetingId: text("meeting_id")
    .notNull()
    .references(() => meetings.id, { onDelete: "cascade" }),
  requestedBy: text("requested_by")
    .notNull()
    .references(() => users.id),
  goal: text("goal").notNull(),
  whyNotAsync: text("why_not_async").notNull(),
  requestedMinutes: real("requested_minutes").notNull(),
  status: text("status", {
    enum: ["pending", "approved", "rejected"],
  })
    .notNull()
    .default("pending"),
  reviewedBy: text("reviewed_by").references(() => users.id),
  reviewReason: text("review_reason"),
  reviewedAt: integer("reviewed_at", { mode: "timestamp" }),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

// ─── Blockers ────────────────────────────────────────────────────────────────
export const blockers = sqliteTable("blockers", {
  id: text("id").primaryKey(),
  workspaceId: text("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description").notNull(),
  priority: text("priority", {
    enum: ["low", "medium", "high", "critical"],
  })
    .notNull()
    .default("medium"),
  status: text("status", {
    enum: ["open", "in_progress", "resolved", "closed"],
  })
    .notNull()
    .default("open"),
  ownerId: text("owner_id")
    .notNull()
    .references(() => users.id),
  createdBy: text("created_by")
    .notNull()
    .references(() => users.id),
  resolvedAt: integer("resolved_at", { mode: "timestamp" }),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

// ─── Blocker Comments ────────────────────────────────────────────────────────
export const blockerComments = sqliteTable("blocker_comments", {
  id: text("id").primaryKey(),
  blockerId: text("blocker_id")
    .notNull()
    .references(() => blockers.id, { onDelete: "cascade" }),
  workspaceId: text("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  authorId: text("author_id")
    .notNull()
    .references(() => users.id),
  content: text("content").notNull(),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

// ─── Actions ─────────────────────────────────────────────────────────────────
export const actions = sqliteTable("actions", {
  id: text("id").primaryKey(),
  workspaceId: text("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description").notNull(),
  ownerId: text("owner_id")
    .notNull()
    .references(() => users.id),
  status: text("status", {
    enum: ["todo", "in_progress", "completed", "verified"],
  })
    .notNull()
    .default("todo"),
  deadline: integer("deadline", { mode: "timestamp" }),
  completedAt: integer("completed_at", { mode: "timestamp" }),
  verifiedBy: text("verified_by").references(() => users.id),
  verifiedAt: integer("verified_at", { mode: "timestamp" }),
  sourceType: text("source_type", {
    enum: ["blocker", "decision"],
  }).notNull(),
  sourceId: text("source_id").notNull(),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

// ─── Audit Logs ──────────────────────────────────────────────────────────────
export const auditLogs = sqliteTable("audit_logs", {
  id: text("id").primaryKey(),
  workspaceId: text("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  actorId: text("actor_id").references(() => users.id),
  entityType: text("entity_type").notNull(),
  entityId: text("entity_id").notNull(),
  action: text("action").notNull(),
  metadata: text("metadata"), // JSON string
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

// ─── Types ───────────────────────────────────────────────────────────────────
export type Workspace = typeof workspaces.$inferSelect;
export type User = typeof users.$inferSelect;
export type Campaign = typeof campaigns.$inferSelect;
export type Meeting = typeof meetings.$inferSelect;
export type RestoreRequest = typeof restoreRequests.$inferSelect;
export type Blocker = typeof blockers.$inferSelect;
export type BlockerComment = typeof blockerComments.$inferSelect;
export type Action = typeof actions.$inferSelect;
export type AuditLog = typeof auditLogs.$inferSelect;

export type MeetingStatus = Meeting["status"];
export type CampaignPhase = Campaign["phase"];
export type UserRole = User["role"];
