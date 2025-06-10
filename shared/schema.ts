import {
  pgTable,
  text,
  varchar,
  timestamp,
  jsonb,
  index,
  serial,
  integer,
  boolean,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().notNull(),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Organizations
export const organizations = pgTable("organizations", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  ownerId: varchar("owner_id").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Circles - the core organizational structure in Holacracy
export const circles = pgTable("circles", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  purpose: text("purpose"),
  domain: text("domain"),
  parentCircleId: integer("parent_circle_id").references(() => circles.id),
  organizationId: integer("organization_id").notNull().references(() => organizations.id),
  leadLinkUserId: varchar("lead_link_user_id").references(() => users.id),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Roles within circles
export const roles = pgTable("roles", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  purpose: text("purpose"),
  domain: text("domain"),
  accountabilities: text("accountabilities").array(),
  circleId: integer("circle_id").notNull().references(() => circles.id),
  assignedUserId: varchar("assigned_user_id").references(() => users.id),
  isCore: boolean("is_core").default(false), // Core roles like Lead Link, Rep Link, Secretary, Facilitator
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Tensions - issues or improvements identified by circle members
export const tensions = pgTable("tensions", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  raisedByUserId: varchar("raised_by_user_id").notNull().references(() => users.id),
  circleId: integer("circle_id").notNull().references(() => circles.id),
  priority: varchar("priority", { length: 50 }).default("medium"), // low, medium, high, urgent
  status: varchar("status", { length: 50 }).default("open"), // open, processing, resolved, closed
  type: varchar("type", { length: 50 }).default("governance"), // governance, tactical
  resolvedAt: timestamp("resolved_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Governance meetings
export const meetings = pgTable("meetings", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  circleId: integer("circle_id").notNull().references(() => circles.id),
  facilitatorUserId: varchar("facilitator_user_id").references(() => users.id),
  secretaryUserId: varchar("secretary_user_id").references(() => users.id),
  scheduledAt: timestamp("scheduled_at").notNull(),
  startedAt: timestamp("started_at"),
  endedAt: timestamp("ended_at"),
  status: varchar("status", { length: 50 }).default("scheduled"), // scheduled, in_progress, completed, cancelled
  meetingType: varchar("meeting_type", { length: 50 }).default("governance"), // governance, tactical
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Meeting participants
export const meetingParticipants = pgTable("meeting_participants", {
  id: serial("id").primaryKey(),
  meetingId: integer("meeting_id").notNull().references(() => meetings.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  roleId: integer("role_id").references(() => roles.id),
  isRequired: boolean("is_required").default(false),
  attended: boolean("attended").default(false),
});

// Meeting tensions - tensions processed in specific meetings
export const meetingTensions = pgTable("meeting_tensions", {
  id: serial("id").primaryKey(),
  meetingId: integer("meeting_id").notNull().references(() => meetings.id),
  tensionId: integer("tension_id").notNull().references(() => tensions.id),
  processedOrder: integer("processed_order"),
  outcome: text("outcome"),
  processingNotes: text("processing_notes"),
});

// Policies - governance decisions made by circles
export const policies = pgTable("policies", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  content: text("content").notNull(),
  circleId: integer("circle_id").notNull().references(() => circles.id),
  createdByUserId: varchar("created_by_user_id").notNull().references(() => users.id),
  approvedAt: timestamp("approved_at"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Organization memberships
export const organizationMembers = pgTable("organization_members", {
  id: serial("id").primaryKey(),
  organizationId: integer("organization_id").notNull().references(() => organizations.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  isAdmin: boolean("is_admin").default(false),
  joinedAt: timestamp("joined_at").defaultNow(),
});

// Zod schemas
export const upsertUserSchema = createInsertSchema(users);
export const insertOrganizationSchema = createInsertSchema(organizations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export const insertCircleSchema = createInsertSchema(circles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export const insertRoleSchema = createInsertSchema(roles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export const insertTensionSchema = createInsertSchema(tensions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  resolvedAt: true,
});
export const insertMeetingSchema = createInsertSchema(meetings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  startedAt: true,
  endedAt: true,
});
export const insertPolicySchema = createInsertSchema(policies).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  approvedAt: true,
});

// Types
export type UpsertUser = z.infer<typeof upsertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertOrganization = z.infer<typeof insertOrganizationSchema>;
export type Organization = typeof organizations.$inferSelect;
export type InsertCircle = z.infer<typeof insertCircleSchema>;
export type Circle = typeof circles.$inferSelect;
export type InsertRole = z.infer<typeof insertRoleSchema>;
export type Role = typeof roles.$inferSelect;
export type InsertTension = z.infer<typeof insertTensionSchema>;
export type Tension = typeof tensions.$inferSelect;
export type InsertMeeting = z.infer<typeof insertMeetingSchema>;
export type Meeting = typeof meetings.$inferSelect;
export type InsertPolicy = z.infer<typeof insertPolicySchema>;
export type Policy = typeof policies.$inferSelect;
export type OrganizationMember = typeof organizationMembers.$inferSelect;
export type MeetingParticipant = typeof meetingParticipants.$inferSelect;
export type MeetingTension = typeof meetingTensions.$inferSelect;
