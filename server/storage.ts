import {
  users,
  organizations,
  circles,
  roles,
  tensions,
  meetings,
  policies,
  organizationMembers,
  meetingParticipants,
  meetingTensions,
  type User,
  type UpsertUser,
  type Organization,
  type InsertOrganization,
  type Circle,
  type InsertCircle,
  type Role,
  type InsertRole,
  type Tension,
  type InsertTension,
  type Meeting,
  type InsertMeeting,
  type Policy,
  type InsertPolicy,
  type OrganizationMember,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, asc } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Organization operations
  createOrganization(organization: InsertOrganization): Promise<Organization>;
  getUserOrganizations(userId: string): Promise<Organization[]>;
  getOrganization(id: number): Promise<Organization | undefined>;
  
  // Circle operations
  createCircle(circle: InsertCircle): Promise<Circle>;
  getCirclesByOrganization(organizationId: number): Promise<Circle[]>;
  getCircle(id: number): Promise<Circle | undefined>;
  updateCircle(id: number, updates: Partial<InsertCircle>): Promise<Circle>;
  deleteCircle(id: number): Promise<void>;
  
  // Role operations
  createRole(role: InsertRole): Promise<Role>;
  getRolesByCircle(circleId: number): Promise<Role[]>;
  getRolesByOrganization(organizationId: number): Promise<Role[]>;
  getRole(id: number): Promise<Role | undefined>;
  updateRole(id: number, updates: Partial<InsertRole>): Promise<Role>;
  deleteRole(id: number): Promise<void>;
  getUserRoles(userId: string, organizationId: number): Promise<Role[]>;
  
  // Tension operations
  createTension(tension: InsertTension): Promise<Tension>;
  getTensionsByCircle(circleId: number): Promise<Tension[]>;
  getTensionsByOrganization(organizationId: number): Promise<Tension[]>;
  getTension(id: number): Promise<Tension | undefined>;
  updateTension(id: number, updates: Partial<InsertTension>): Promise<Tension>;
  deleteTension(id: number): Promise<void>;
  
  // Meeting operations
  createMeeting(meeting: InsertMeeting): Promise<Meeting>;
  getMeetingsByCircle(circleId: number): Promise<Meeting[]>;
  getMeetingsByOrganization(organizationId: number): Promise<Meeting[]>;
  getMeeting(id: number): Promise<Meeting | undefined>;
  updateMeeting(id: number, updates: Partial<InsertMeeting>): Promise<Meeting>;
  deleteMeeting(id: number): Promise<void>;
  
  // Policy operations
  createPolicy(policy: InsertPolicy): Promise<Policy>;
  getPoliciesByCircle(circleId: number): Promise<Policy[]>;
  getPoliciesByOrganization(organizationId: number): Promise<Policy[]>;
  getPolicy(id: number): Promise<Policy | undefined>;
  updatePolicy(id: number, updates: Partial<InsertPolicy>): Promise<Policy>;
  deletePolicy(id: number): Promise<void>;
  
  // Organization membership
  addOrganizationMember(organizationId: number, userId: string, isAdmin?: boolean): Promise<OrganizationMember>;
  getOrganizationMembers(organizationId: number): Promise<OrganizationMember[]>;
  isOrganizationMember(organizationId: number, userId: string): Promise<boolean>;
  
  // Dashboard statistics
  getDashboardStats(organizationId: number): Promise<{
    circleCount: number;
    roleCount: number;
    openTensionCount: number;
    upcomingMeetingCount: number;
  }>;
  
  // Context content
  getContextContent(): Promise<{
    title: string;
    content: string;
    updatedAt: string;
    sections?: Array<{
      title: string;
      content: string;
    }>;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Organization operations
  async createOrganization(organization: InsertOrganization): Promise<Organization> {
    const [org] = await db.insert(organizations).values(organization).returning();
    
    // Add the creator as an admin member
    await this.addOrganizationMember(org.id, organization.ownerId, true);
    
    return org;
  }

  async getUserOrganizations(userId: string): Promise<Organization[]> {
    const result = await db
      .select({ organization: organizations })
      .from(organizations)
      .innerJoin(organizationMembers, eq(organizations.id, organizationMembers.organizationId))
      .where(eq(organizationMembers.userId, userId));
    
    return result.map(r => r.organization);
  }

  async getOrganization(id: number): Promise<Organization | undefined> {
    const [org] = await db.select().from(organizations).where(eq(organizations.id, id));
    return org;
  }

  // Circle operations
  async createCircle(circle: InsertCircle): Promise<Circle> {
    const [newCircle] = await db.insert(circles).values(circle).returning();
    return newCircle;
  }

  async getCirclesByOrganization(organizationId: number): Promise<Circle[]> {
    return await db
      .select()
      .from(circles)
      .where(and(eq(circles.organizationId, organizationId), eq(circles.isActive, true)))
      .orderBy(asc(circles.name));
  }

  async getCircle(id: number): Promise<Circle | undefined> {
    const [circle] = await db.select().from(circles).where(eq(circles.id, id));
    return circle;
  }

  async updateCircle(id: number, updates: Partial<InsertCircle>): Promise<Circle> {
    const [updatedCircle] = await db
      .update(circles)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(circles.id, id))
      .returning();
    return updatedCircle;
  }

  async deleteCircle(id: number): Promise<void> {
    await db.update(circles).set({ isActive: false }).where(eq(circles.id, id));
  }

  // Role operations
  async createRole(role: InsertRole): Promise<Role> {
    const [newRole] = await db.insert(roles).values(role).returning();
    return newRole;
  }

  async getRolesByCircle(circleId: number): Promise<Role[]> {
    const result = await db
      .select({
        role: roles,
        user: users
      })
      .from(roles)
      .leftJoin(users, eq(roles.assignedUserId, users.id))
      .where(and(eq(roles.circleId, circleId), eq(roles.isActive, true)))
      .orderBy(asc(roles.name));
    
    return result.map(r => ({
      ...r.role,
      assignedUserName: r.user ? `${r.user.firstName || ''} ${r.user.lastName || ''}`.trim() : null,
      assignedUserEmail: r.user?.email || null
    }));
  }

  async getRole(id: number): Promise<Role | undefined> {
    const [role] = await db.select().from(roles).where(eq(roles.id, id));
    return role;
  }

  async updateRole(id: number, updates: Partial<InsertRole>): Promise<Role> {
    const [updatedRole] = await db
      .update(roles)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(roles.id, id))
      .returning();
    return updatedRole;
  }

  async deleteRole(id: number): Promise<void> {
    await db.update(roles).set({ isActive: false }).where(eq(roles.id, id));
  }

  async getRolesByOrganization(organizationId: number): Promise<Role[]> {
    const result = await db
      .select({
        role: roles,
        user: users
      })
      .from(roles)
      .innerJoin(circles, eq(roles.circleId, circles.id))
      .leftJoin(users, eq(roles.assignedUserId, users.id))
      .where(and(eq(circles.organizationId, organizationId), eq(roles.isActive, true)))
      .orderBy(asc(roles.name));
    
    return result.map(r => ({
      ...r.role,
      assignedUserName: r.user ? `${r.user.firstName || ''} ${r.user.lastName || ''}`.trim() : null,
      assignedUserEmail: r.user?.email || null
    }));
  }

  async getUserRoles(userId: string, organizationId: number): Promise<Role[]> {
    const result = await db
      .select({ role: roles })
      .from(roles)
      .innerJoin(circles, eq(roles.circleId, circles.id))
      .where(
        and(
          eq(roles.assignedUserId, userId),
          eq(circles.organizationId, organizationId),
          eq(roles.isActive, true)
        )
      );
    
    return result.map(r => r.role);
  }

  // Tension operations
  async createTension(tension: InsertTension): Promise<Tension> {
    const [newTension] = await db.insert(tensions).values(tension).returning();
    return newTension;
  }

  async getTensionsByCircle(circleId: number): Promise<Tension[]> {
    return await db
      .select()
      .from(tensions)
      .where(eq(tensions.circleId, circleId))
      .orderBy(desc(tensions.createdAt));
  }

  async getTensionsByOrganization(organizationId: number): Promise<Tension[]> {
    const result = await db
      .select({ tension: tensions })
      .from(tensions)
      .innerJoin(circles, eq(tensions.circleId, circles.id))
      .where(eq(circles.organizationId, organizationId))
      .orderBy(desc(tensions.createdAt));
    
    return result.map(r => ({
      ...r.tension,
      raisedByUserId: r.tension.raisedByUserId,
      circleId: r.tension.circleId,
      createdAt: r.tension.createdAt,
      updatedAt: r.tension.updatedAt
    }));
  }

  async getTension(id: number): Promise<Tension | undefined> {
    const [tension] = await db.select().from(tensions).where(eq(tensions.id, id));
    return tension;
  }

  async updateTension(id: number, updates: Partial<InsertTension>): Promise<Tension> {
    const [updatedTension] = await db
      .update(tensions)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(tensions.id, id))
      .returning();
    return updatedTension;
  }

  async deleteTension(id: number): Promise<void> {
    await db.delete(tensions).where(eq(tensions.id, id));
  }

  // Meeting operations
  async createMeeting(meeting: InsertMeeting): Promise<Meeting> {
    const [newMeeting] = await db.insert(meetings).values(meeting).returning();
    return newMeeting;
  }

  async getMeetingsByCircle(circleId: number): Promise<Meeting[]> {
    return await db
      .select()
      .from(meetings)
      .where(eq(meetings.circleId, circleId))
      .orderBy(desc(meetings.scheduledAt));
  }

  async getMeetingsByOrganization(organizationId: number): Promise<Meeting[]> {
    const result = await db
      .select({ meeting: meetings })
      .from(meetings)
      .innerJoin(circles, eq(meetings.circleId, circles.id))
      .where(eq(circles.organizationId, organizationId))
      .orderBy(desc(meetings.scheduledAt));
    
    return result.map(r => r.meeting);
  }

  async getMeeting(id: number): Promise<Meeting | undefined> {
    const [meeting] = await db.select().from(meetings).where(eq(meetings.id, id));
    return meeting;
  }

  async updateMeeting(id: number, updates: Partial<InsertMeeting>): Promise<Meeting> {
    const [updatedMeeting] = await db
      .update(meetings)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(meetings.id, id))
      .returning();
    return updatedMeeting;
  }

  async deleteMeeting(id: number): Promise<void> {
    await db.delete(meetings).where(eq(meetings.id, id));
  }

  // Policy operations
  async createPolicy(policy: InsertPolicy): Promise<Policy> {
    const [newPolicy] = await db.insert(policies).values(policy).returning();
    return newPolicy;
  }

  async getPoliciesByCircle(circleId: number): Promise<Policy[]> {
    return await db
      .select()
      .from(policies)
      .where(and(eq(policies.circleId, circleId), eq(policies.isActive, true)))
      .orderBy(desc(policies.createdAt));
  }

  async getPoliciesByOrganization(organizationId: number): Promise<Policy[]> {
    const result = await db
      .select({ policy: policies })
      .from(policies)
      .innerJoin(circles, eq(policies.circleId, circles.id))
      .where(and(eq(circles.organizationId, organizationId), eq(policies.isActive, true)))
      .orderBy(desc(policies.createdAt));
    
    return result.map(r => r.policy);
  }

  async getPolicy(id: number): Promise<Policy | undefined> {
    const [policy] = await db.select().from(policies).where(eq(policies.id, id));
    return policy;
  }

  async updatePolicy(id: number, updates: Partial<InsertPolicy>): Promise<Policy> {
    const [updatedPolicy] = await db
      .update(policies)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(policies.id, id))
      .returning();
    return updatedPolicy;
  }

  async deletePolicy(id: number): Promise<void> {
    await db.update(policies).set({ isActive: false }).where(eq(policies.id, id));
  }

  // Organization membership
  async addOrganizationMember(organizationId: number, userId: string, isAdmin = false): Promise<OrganizationMember> {
    const [member] = await db
      .insert(organizationMembers)
      .values({ organizationId, userId, isAdmin })
      .returning();
    return member;
  }

  async getOrganizationMembers(organizationId: number): Promise<OrganizationMember[]> {
    return await db
      .select()
      .from(organizationMembers)
      .where(eq(organizationMembers.organizationId, organizationId));
  }

  async isOrganizationMember(organizationId: number, userId: string): Promise<boolean> {
    const [member] = await db
      .select()
      .from(organizationMembers)
      .where(
        and(
          eq(organizationMembers.organizationId, organizationId),
          eq(organizationMembers.userId, userId)
        )
      );
    return !!member;
  }

  // Dashboard statistics
  async getDashboardStats(organizationId: number): Promise<{
    circleCount: number;
    roleCount: number;
    openTensionCount: number;
    upcomingMeetingCount: number;
  }> {
    const circleCountQuery = db
      .select({ count: circles.id })
      .from(circles)
      .where(and(eq(circles.organizationId, organizationId), eq(circles.isActive, true)));
    
    const roleCountQuery = db
      .select({ count: roles.id })
      .from(roles)
      .innerJoin(circles, eq(roles.circleId, circles.id))
      .where(and(eq(circles.organizationId, organizationId), eq(roles.isActive, true)));
    
    const openTensionCountQuery = db
      .select({ count: tensions.id })
      .from(tensions)
      .innerJoin(circles, eq(tensions.circleId, circles.id))
      .where(and(eq(circles.organizationId, organizationId), eq(tensions.status, 'Open')));
    
    const upcomingMeetingCountQuery = db
      .select({ count: meetings.id })
      .from(meetings)
      .innerJoin(circles, eq(meetings.circleId, circles.id))
      .where(
        and(
          eq(circles.organizationId, organizationId),
          eq(meetings.status, 'Scheduled')
        )
      );

    const [circleResult, roleResult, tensionResult, meetingResult] = await Promise.all([
      circleCountQuery,
      roleCountQuery,
      openTensionCountQuery,
      upcomingMeetingCountQuery,
    ]);

    return {
      circleCount: circleResult.length,
      roleCount: roleResult.length,
      openTensionCount: tensionResult.length,
      upcomingMeetingCount: meetingResult.length,
    };
  }

  async getContextContent(): Promise<{
    title: string;
    content: string;
    updatedAt: string;
    sections?: Array<{
      title: string;
      content: string;
    }>;
  }> {
    // Fallback for database storage - return placeholder until Notion context is available
    return {
      title: "Organization Context",
      content: "<p>Context information will be available when using Notion storage mode.</p>",
      updatedAt: new Date().toISOString(),
    };
  }
}

import { SimpleNotionStorage } from "./simple-notion-storage";

// Storage instances - cached for performance
let dbStorage: DatabaseStorage | null = null;
let notionStorage: SimpleNotionStorage | null = null;

// Storage mode state
let currentStorageMode: 'database' | 'notion' = 'notion';

// Get storage instance based on current mode
function getStorageInstance(): IStorage {
  if (currentStorageMode === 'database') {
    if (!dbStorage) {
      dbStorage = new DatabaseStorage();
      console.log('Using PostgreSQL storage for fast data access');
    }
    return dbStorage;
  } else {
    if (!notionStorage) {
      notionStorage = new SimpleNotionStorage();
      console.log('Using Notion storage for live data access');
    }
    return notionStorage;
  }
}

// Function to switch storage mode
export function setStorageMode(mode: 'database' | 'notion') {
  currentStorageMode = mode;
  console.log(`Switched to ${mode} storage mode`);
}

// Function to get current storage mode
export function getStorageMode(): 'database' | 'notion' {
  return currentStorageMode;
}

// Export storage as a getter that always returns the correct instance
export const storage = new Proxy({} as IStorage, {
  get(target, prop) {
    const instance = getStorageInstance();
    const value = (instance as any)[prop];
    return typeof value === 'function' ? value.bind(instance) : value;
  }
});

// Alias for compatibility
export const getStorage = () => storage;
