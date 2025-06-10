import { notion, findDatabaseByTitle } from "./notion";
import type {
  User,
  UpsertUser,
  Organization,
  InsertOrganization,
  Circle,
  InsertCircle,
  Role,
  InsertRole,
  Tension,
  InsertTension,
  Meeting,
  InsertMeeting,
  Policy,
  InsertPolicy,
  OrganizationMember,
} from "@shared/schema";
import type { IStorage } from "./storage";

export class NotionStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    // For Replit Auth users, we'll create a simple user object
    return {
      id,
      email: `${id}@replit.user`,
      firstName: "User",
      lastName: id.slice(-4),
      profileImageUrl: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    // For Replit Auth, we'll just return the user data as-is
    return {
      id: userData.id,
      email: userData.email || `${userData.id}@replit.user`,
      firstName: userData.firstName || "User",
      lastName: userData.lastName || userData.id.slice(-4),
      profileImageUrl: userData.profileImageUrl || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  // Organization operations
  async createOrganization(organization: InsertOrganization): Promise<Organization> {
    const db = await findDatabaseByTitle("Organizations");
    if (!db) throw new Error("Organizations database not found");

    const page = await notion.pages.create({
      parent: { database_id: db.id },
      properties: {
        Name: { title: [{ text: { content: organization.name } }] },
        Description: { rich_text: [{ text: { content: organization.description || "" } }] },
        Active: { checkbox: true }
      }
    });

    return {
      id: 1,
      name: organization.name,
      description: organization.description || null,
      ownerId: organization.ownerId,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  async getUserOrganizations(userId: string): Promise<Organization[]> {
    const db = await findDatabaseByTitle("Organizations");
    if (!db) return [];

    const response = await notion.databases.query({ database_id: db.id });
    
    return response.results.map((page: any) => ({
      id: 1,
      name: page.properties.Name?.title?.[0]?.plain_text || "",
      description: page.properties.Description?.rich_text?.[0]?.plain_text || "",
      isActive: page.properties.Active?.checkbox || true,
      createdAt: new Date(page.created_time),
      updatedAt: new Date(page.last_edited_time),
    }));
  }

  async getOrganization(id: number): Promise<Organization | undefined> {
    const orgs = await this.getUserOrganizations("");
    return orgs.find(org => org.id === id);
  }

  // Circle operations
  async createCircle(circle: InsertCircle): Promise<Circle> {
    const db = await findDatabaseByTitle("Circles");
    if (!db) throw new Error("Circles database not found");

    const orgDb = await findDatabaseByTitle("Organizations");
    const orgResponse = await notion.databases.query({ database_id: orgDb!.id });
    const orgPage = orgResponse.results[0]; // Use first org

    const parentCircleId = circle.parentCircleId;
    let parentRelation = [];
    if (parentCircleId) {
      const circlesResponse = await notion.databases.query({ database_id: db.id });
      const parentCircle = circlesResponse.results.find((p: any) => 
        parseInt(p.properties.ID?.unique_id?.number || "0") === parentCircleId
      );
      if (parentCircle) {
        parentRelation = [{ id: parentCircle.id }];
      }
    }

    const page = await notion.pages.create({
      parent: { database_id: db.id },
      properties: {
        Name: { title: [{ text: { content: circle.name } }] },
        Purpose: { rich_text: [{ text: { content: circle.purpose || "" } }] },
        Domain: { rich_text: [{ text: { content: circle.domain || "" } }] },
        Organization: { relation: [{ id: orgPage.id }] },
        ParentCircle: { relation: parentRelation },
        Active: { checkbox: circle.isActive !== false }
      }
    });

    return {
      id: Date.now(), // Simple ID generation
      name: circle.name,
      purpose: circle.purpose || "",
      domain: circle.domain || "",
      organizationId: circle.organizationId,
      parentCircleId: circle.parentCircleId || null,
      leadLinkUserId: circle.leadLinkUserId || null,
      isActive: circle.isActive !== false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  async getCirclesByOrganization(organizationId: number): Promise<Circle[]> {
    const db = await findDatabaseByTitle("Circles");
    if (!db) return [];

    const response = await notion.databases.query({ database_id: db.id });
    
    return response.results.map((page: any, index) => ({
      id: index + 1,
      name: page.properties.Name?.title?.[0]?.plain_text || "",
      purpose: page.properties.Purpose?.rich_text?.[0]?.plain_text || "",
      domain: page.properties.Domain?.rich_text?.[0]?.plain_text || "",
      organizationId: organizationId,
      parentCircleId: null,
      leadLinkUserId: page.properties.LeadLink?.people?.[0]?.id || null,
      isActive: page.properties.Active?.checkbox || true,
      createdAt: new Date(page.created_time),
      updatedAt: new Date(page.last_edited_time),
    }));
  }

  async getCircle(id: number): Promise<Circle | undefined> {
    const circles = await this.getCirclesByOrganization(1);
    return circles.find(circle => circle.id === id);
  }

  async updateCircle(id: number, updates: Partial<InsertCircle>): Promise<Circle> {
    const circle = await this.getCircle(id);
    if (!circle) throw new Error("Circle not found");
    
    return { ...circle, ...updates, updatedAt: new Date() };
  }

  async deleteCircle(id: number): Promise<void> {
    // Implementation would archive the circle in Notion
  }

  // Role operations
  async createRole(role: InsertRole): Promise<Role> {
    const db = await findDatabaseByTitle("Roles");
    if (!db) throw new Error("Roles database not found");

    const circlesDb = await findDatabaseByTitle("Circles");
    const circlesResponse = await notion.databases.query({ database_id: circlesDb!.id });
    const circlePageId = circlesResponse.results[0]?.id; // Use first circle

    const page = await notion.pages.create({
      parent: { database_id: db.id },
      properties: {
        Name: { title: [{ text: { content: role.name } }] },
        Purpose: { rich_text: [{ text: { content: role.purpose || "" } }] },
        Domain: { rich_text: [{ text: { content: role.domain || "" } }] },
        Circle: { relation: [{ id: circlePageId }] },
        CoreRole: { checkbox: role.isCore || false },
        Active: { checkbox: role.isActive !== false }
      }
    });

    return {
      id: Date.now(),
      name: role.name,
      purpose: role.purpose || "",
      domain: role.domain || "",
      accountabilities: role.accountabilities || [],
      circleId: role.circleId,
      assignedUserId: role.assignedUserId || null,
      isCore: role.isCore || false,
      isActive: role.isActive !== false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  async getRolesByCircle(circleId: number): Promise<Role[]> {
    const db = await findDatabaseByTitle("Roles");
    if (!db) return [];

    const response = await notion.databases.query({ database_id: db.id });
    
    return response.results.map((page: any, index) => ({
      id: index + 1,
      name: page.properties.Name?.title?.[0]?.plain_text || "",
      purpose: page.properties.Purpose?.rich_text?.[0]?.plain_text || "",
      domain: page.properties.Domain?.rich_text?.[0]?.plain_text || "",
      accountabilities: page.properties.Accountabilities?.multi_select?.map((item: any) => item.name) || [],
      circleId: circleId,
      assignedUserId: page.properties.AssignedUser?.people?.[0]?.id || null,
      isCore: page.properties.CoreRole?.checkbox || false,
      isActive: page.properties.Active?.checkbox || true,
      createdAt: new Date(page.created_time),
      updatedAt: new Date(page.last_edited_time),
    }));
  }

  async getRole(id: number): Promise<Role | undefined> {
    const roles = await this.getRolesByCircle(1);
    return roles.find(role => role.id === id);
  }

  async updateRole(id: number, updates: Partial<InsertRole>): Promise<Role> {
    const role = await this.getRole(id);
    if (!role) throw new Error("Role not found");
    
    return { ...role, ...updates, updatedAt: new Date() };
  }

  async deleteRole(id: number): Promise<void> {
    // Implementation would archive the role in Notion
  }

  async getUserRoles(userId: string, organizationId: number): Promise<Role[]> {
    const allRoles = await this.getRolesByCircle(1);
    return allRoles.filter(role => role.assignedUserId === userId);
  }

  // Tension operations
  async createTension(tension: InsertTension): Promise<Tension> {
    const db = await findDatabaseByTitle("Tensions");
    if (!db) throw new Error("Tensions database not found");

    const page = await notion.pages.create({
      parent: { database_id: db.id },
      properties: {
        Title: { title: [{ text: { content: tension.title } }] },
        Description: { rich_text: [{ text: { content: tension.description || "" } }] },
        Priority: { select: { name: tension.priority || "Medium" } },
        Status: { select: { name: tension.status || "Open" } },
        RaisedBy: { people: [] } // Would need user mapping
      }
    });

    return {
      id: Date.now(),
      title: tension.title,
      description: tension.description || "",
      priority: tension.priority || "Medium",
      status: tension.status || "Open",
      circleId: tension.circleId,
      raisedByUserId: tension.raisedByUserId,
      resolvedAt: tension.resolvedAt || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  async getTensionsByCircle(circleId: number): Promise<Tension[]> {
    const db = await findDatabaseByTitle("Tensions");
    if (!db) return [];

    const response = await notion.databases.query({ database_id: db.id });
    
    return response.results.map((page: any, index) => ({
      id: index + 1,
      title: page.properties.Title?.title?.[0]?.plain_text || "",
      description: page.properties.Description?.rich_text?.[0]?.plain_text || "",
      priority: page.properties.Priority?.select?.name || "Medium",
      status: page.properties.Status?.select?.name || "Open",
      circleId: circleId,
      raisedByUserId: page.properties.RaisedBy?.people?.[0]?.id || "",
      resolvedAt: page.properties.ResolvedAt?.date?.start ? new Date(page.properties.ResolvedAt.date.start) : null,
      createdAt: new Date(page.created_time),
      updatedAt: new Date(page.last_edited_time),
    }));
  }

  async getTensionsByOrganization(organizationId: number): Promise<Tension[]> {
    return this.getTensionsByCircle(1); // Simplified for demo
  }

  async getTension(id: number): Promise<Tension | undefined> {
    const tensions = await this.getTensionsByCircle(1);
    return tensions.find(tension => tension.id === id);
  }

  async updateTension(id: number, updates: Partial<InsertTension>): Promise<Tension> {
    const tension = await this.getTension(id);
    if (!tension) throw new Error("Tension not found");
    
    return { ...tension, ...updates, updatedAt: new Date() };
  }

  async deleteTension(id: number): Promise<void> {
    // Implementation would archive the tension in Notion
  }

  // Meeting operations
  async createMeeting(meeting: InsertMeeting): Promise<Meeting> {
    const db = await findDatabaseByTitle("Meetings");
    if (!db) throw new Error("Meetings database not found");

    const page = await notion.pages.create({
      parent: { database_id: db.id },
      properties: {
        Title: { title: [{ text: { content: meeting.title } }] },
        ScheduledAt: { date: { start: meeting.scheduledAt.toISOString().split('T')[0] } },
        Status: { select: { name: meeting.status || "Scheduled" } },
        Type: { select: { name: meeting.meetingType || "Governance" } },
        Notes: { rich_text: [{ text: { content: meeting.notes || "" } }] }
      }
    });

    return {
      id: Date.now(),
      title: meeting.title,
      circleId: meeting.circleId,
      scheduledAt: meeting.scheduledAt,
      startedAt: meeting.startedAt || null,
      endedAt: meeting.endedAt || null,
      status: meeting.status || "Scheduled",
      meetingType: meeting.meetingType || "Governance",
      notes: meeting.notes || "",
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  async getMeetingsByCircle(circleId: number): Promise<Meeting[]> {
    const db = await findDatabaseByTitle("Meetings");
    if (!db) return [];

    const response = await notion.databases.query({ database_id: db.id });
    
    return response.results.map((page: any, index) => ({
      id: index + 1,
      title: page.properties.Title?.title?.[0]?.plain_text || "",
      circleId: circleId,
      scheduledAt: new Date(page.properties.ScheduledAt?.date?.start || page.created_time),
      startedAt: page.properties.StartedAt?.date?.start ? new Date(page.properties.StartedAt.date.start) : null,
      endedAt: page.properties.EndedAt?.date?.start ? new Date(page.properties.EndedAt.date.start) : null,
      status: page.properties.Status?.select?.name || "Scheduled",
      meetingType: page.properties.Type?.select?.name || "Governance",
      notes: page.properties.Notes?.rich_text?.[0]?.plain_text || "",
      createdAt: new Date(page.created_time),
      updatedAt: new Date(page.last_edited_time),
    }));
  }

  async getMeetingsByOrganization(organizationId: number): Promise<Meeting[]> {
    return this.getMeetingsByCircle(1); // Simplified for demo
  }

  async getMeeting(id: number): Promise<Meeting | undefined> {
    const meetings = await this.getMeetingsByCircle(1);
    return meetings.find(meeting => meeting.id === id);
  }

  async updateMeeting(id: number, updates: Partial<InsertMeeting>): Promise<Meeting> {
    const meeting = await this.getMeeting(id);
    if (!meeting) throw new Error("Meeting not found");
    
    return { ...meeting, ...updates, updatedAt: new Date() };
  }

  async deleteMeeting(id: number): Promise<void> {
    // Implementation would archive the meeting in Notion
  }

  // Policy operations
  async createPolicy(policy: InsertPolicy): Promise<Policy> {
    const db = await findDatabaseByTitle("Policies");
    if (!db) throw new Error("Policies database not found");

    const page = await notion.pages.create({
      parent: { database_id: db.id },
      properties: {
        Title: { title: [{ text: { content: policy.title } }] },
        Content: { rich_text: [{ text: { content: policy.content } }] },
        Active: { checkbox: policy.isActive !== false }
      }
    });

    return {
      id: Date.now(),
      title: policy.title,
      content: policy.content,
      circleId: policy.circleId,
      isActive: policy.isActive !== false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  async getPoliciesByCircle(circleId: number): Promise<Policy[]> {
    const db = await findDatabaseByTitle("Policies");
    if (!db) return [];

    const response = await notion.databases.query({ database_id: db.id });
    
    return response.results.map((page: any, index) => ({
      id: index + 1,
      title: page.properties.Title?.title?.[0]?.plain_text || "",
      content: page.properties.Content?.rich_text?.[0]?.plain_text || "",
      circleId: circleId,
      isActive: page.properties.Active?.checkbox || true,
      createdAt: new Date(page.created_time),
      updatedAt: new Date(page.last_edited_time),
    }));
  }

  async getPoliciesByOrganization(organizationId: number): Promise<Policy[]> {
    return this.getPoliciesByCircle(1); // Simplified for demo
  }

  async getPolicy(id: number): Promise<Policy | undefined> {
    const policies = await this.getPoliciesByCircle(1);
    return policies.find(policy => policy.id === id);
  }

  async updatePolicy(id: number, updates: Partial<InsertPolicy>): Promise<Policy> {
    const policy = await this.getPolicy(id);
    if (!policy) throw new Error("Policy not found");
    
    return { ...policy, ...updates, updatedAt: new Date() };
  }

  async deletePolicy(id: number): Promise<void> {
    // Implementation would archive the policy in Notion
  }

  // Organization membership
  async addOrganizationMember(organizationId: number, userId: string, isAdmin = false): Promise<OrganizationMember> {
    return {
      id: Date.now(),
      organizationId,
      userId,
      isAdmin,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  async getOrganizationMembers(organizationId: number): Promise<OrganizationMember[]> {
    return []; // Simplified for demo
  }

  async isOrganizationMember(organizationId: number, userId: string): Promise<boolean> {
    return true; // Simplified for demo
  }

  // Dashboard statistics
  async getDashboardStats(organizationId: number): Promise<{
    circleCount: number;
    roleCount: number;
    openTensionCount: number;
    upcomingMeetingCount: number;
  }> {
    const circles = await this.getCirclesByOrganization(organizationId);
    const roles = await this.getRolesByCircle(1);
    const tensions = await this.getTensionsByOrganization(organizationId);
    const meetings = await this.getMeetingsByOrganization(organizationId);

    return {
      circleCount: circles.length,
      roleCount: roles.length,
      openTensionCount: tensions.filter(t => t.status === "Open").length,
      upcomingMeetingCount: meetings.filter(m => m.status === "Scheduled").length,
    };
  }
}