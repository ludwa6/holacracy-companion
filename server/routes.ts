import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage, setStorageMode, getStorageMode } from "./storage";
import { setupSimpleAuth } from "./simple-auth";
import { setupAuthRedirect } from "./auth-redirect";
import { HolacracyAssistant } from "./holacracy-assistant";
import { syncService } from "./sync-service";
import {
  insertOrganizationSchema,
  insertCircleSchema,
  insertRoleSchema,
  insertTensionSchema,
  insertMeetingSchema,
  insertPolicySchema,
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupSimpleAuth(app);
  setupAuthRedirect(app);

  // Auth routes are now handled in simple-auth.ts

  // Storage mode switching endpoints
  app.get("/api/storage/mode", (req, res) => {
    const mode = getStorageMode();
    res.json({ mode: mode === 'database' ? 'database' : 'notion' });
  });

  app.post("/api/storage/mode", async (req, res) => {
    try {
      const { mode } = req.body;
      
      if (mode === 'database') {
        // Switch to PostgreSQL mode - sync from Notion first
        console.log('Switching to Fast Mode (PostgreSQL) - syncing from Notion...');
        await syncService.syncAll();
        setStorageMode('database');
        console.log('Fast Mode activated - data cached in PostgreSQL');
        res.json({ mode: 'database', message: 'Switched to Fast Mode (PostgreSQL)' });
      } else {
        // Switch to Notion mode for live data
        console.log('Switching to Live Mode (Notion) - direct data access');
        setStorageMode('notion');
        res.json({ mode: 'notion', message: 'Switched to Live Mode (Notion)' });
      }
    } catch (error) {
      console.error('Error switching storage mode:', error);
      res.status(500).json({ message: 'Failed to switch storage mode' });
    }
  });

  // Organization routes
  app.post("/api/organizations", async (req: any, res) => {
    try {
      // Use default user for public access
      const userId = "public-user";
      const organizationData = insertOrganizationSchema.parse({
        ...req.body,
        ownerId: userId,
      });
      
      const organization = await storage.createOrganization(organizationData);
      res.json(organization);
    } catch (error) {
      console.error("Error creating organization:", error);
      res.status(400).json({ message: "Failed to create organization" });
    }
  });

  app.get("/api/organizations", async (req: any, res) => {
    try {
      const userId = "public-user";
      const organizations = await storage.getUserOrganizations(userId);
      res.json(organizations);
    } catch (error) {
      console.error("Error fetching organizations:", error);
      res.status(500).json({ message: "Failed to fetch organizations" });
    }
  });

  app.get("/api/organizations/:id", async (req: any, res) => {
    try {
      const organizationId = parseInt(req.params.id);
      
      const organization = await storage.getOrganization(organizationId);
      if (!organization) {
        return res.status(404).json({ message: "Organization not found" });
      }
      
      res.json(organization);
    } catch (error) {
      console.error("Error fetching organization:", error);
      res.status(500).json({ message: "Failed to fetch organization" });
    }
  });

  // Dashboard stats
  app.get("/api/organizations/:id/stats", async (req: any, res) => {
    try {
      const organizationId = parseInt(req.params.id);
      const userId = "public-user";
      
      const isMember = await storage.isOrganizationMember(organizationId, userId);
      if (!isMember) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const stats = await storage.getDashboardStats(organizationId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  // Circle routes
  app.post("/api/circles", async (req: any, res) => {
    try {
      const userId = "public-user";
      const circleData = insertCircleSchema.parse(req.body);
      
      // Check if user is member of the organization
      const isMember = await storage.isOrganizationMember(circleData.organizationId, userId);
      if (!isMember) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const circle = await storage.createCircle(circleData);
      res.json(circle);
    } catch (error) {
      console.error("Error creating circle:", error);
      res.status(400).json({ message: "Failed to create circle" });
    }
  });

  // Dashboard statistics route
  app.get("/api/organizations/:orgId/dashboard-stats", async (req: any, res) => {
    try {
      const organizationId = parseInt(req.params.orgId);
      const userId = "public-user";
      
      const isMember = await storage.isOrganizationMember(organizationId, userId);
      if (!isMember) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const stats = await storage.getDashboardStats(organizationId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  app.get("/api/organizations/:orgId/circles", async (req: any, res) => {
    try {
      const organizationId = parseInt(req.params.orgId);
      const userId = "public-user";
      
      const isMember = await storage.isOrganizationMember(organizationId, userId);
      if (!isMember) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const circles = await storage.getCirclesByOrganization(organizationId);
      res.json(circles);
    } catch (error) {
      console.error("Error fetching circles:", error);
      res.status(500).json({ message: "Failed to fetch circles" });
    }
  });

  app.get("/api/circles/:id", async (req: any, res) => {
    try {
      const circleId = parseInt(req.params.id);
      const userId = "public-user";
      
      const circle = await storage.getCircle(circleId);
      if (!circle) {
        return res.status(404).json({ message: "Circle not found" });
      }
      
      const isMember = await storage.isOrganizationMember(circle.organizationId, userId);
      if (!isMember) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      res.json(circle);
    } catch (error) {
      console.error("Error fetching circle:", error);
      res.status(500).json({ message: "Failed to fetch circle" });
    }
  });

  app.put("/api/circles/:id", async (req: any, res) => {
    try {
      const circleId = parseInt(req.params.id);
      const userId = "public-user";
      const updates = insertCircleSchema.partial().parse(req.body);
      
      const circle = await storage.getCircle(circleId);
      if (!circle) {
        return res.status(404).json({ message: "Circle not found" });
      }
      
      const isMember = await storage.isOrganizationMember(circle.organizationId, userId);
      if (!isMember) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const updatedCircle = await storage.updateCircle(circleId, updates);
      res.json(updatedCircle);
    } catch (error) {
      console.error("Error updating circle:", error);
      res.status(400).json({ message: "Failed to update circle" });
    }
  });

  app.delete("/api/circles/:id", async (req: any, res) => {
    try {
      const circleId = parseInt(req.params.id);
      const userId = "public-user";
      
      const circle = await storage.getCircle(circleId);
      if (!circle) {
        return res.status(404).json({ message: "Circle not found" });
      }
      
      const isMember = await storage.isOrganizationMember(circle.organizationId, userId);
      if (!isMember) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      await storage.deleteCircle(circleId);
      res.json({ message: "Circle deleted successfully" });
    } catch (error) {
      console.error("Error deleting circle:", error);
      res.status(500).json({ message: "Failed to delete circle" });
    }
  });

  // Role routes
  app.post("/api/roles", async (req: any, res) => {
    try {
      const userId = "public-user";
      const roleData = insertRoleSchema.parse(req.body);
      
      const circle = await storage.getCircle(roleData.circleId);
      if (!circle) {
        return res.status(404).json({ message: "Circle not found" });
      }
      
      const isMember = await storage.isOrganizationMember(circle.organizationId, userId);
      if (!isMember) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const role = await storage.createRole(roleData);
      res.json(role);
    } catch (error) {
      console.error("Error creating role:", error);
      res.status(400).json({ message: "Failed to create role" });
    }
  });

  app.get("/api/circles/:circleId/roles", async (req: any, res) => {
    try {
      const circleId = parseInt(req.params.circleId);
      const userId = "public-user";
      
      const circle = await storage.getCircle(circleId);
      if (!circle) {
        return res.status(404).json({ message: "Circle not found" });
      }
      
      const isMember = await storage.isOrganizationMember(circle.organizationId, userId);
      if (!isMember) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const roles = await storage.getRolesByCircle(circleId);
      res.json(roles);
    } catch (error) {
      console.error("Error fetching roles:", error);
      res.status(500).json({ message: "Failed to fetch roles" });
    }
  });

  // Get all roles across all circles in an organization
  app.get("/api/organizations/:id/roles", async (req: any, res) => {
    try {
      const organizationId = parseInt(req.params.id);
      const userId = "public-user";
      
      const isMember = await storage.isOrganizationMember(organizationId, userId);
      if (!isMember) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      // Use optimized method to get all roles at once
      if (typeof storage.getRolesByOrganization === 'function') {
        const allRoles = await storage.getRolesByOrganization(organizationId);
        res.json(allRoles);
      } else {
        // Fallback to circle-by-circle approach
        const circles = await storage.getCirclesByOrganization(organizationId);
        const allRoles = [];
        for (const circle of circles) {
          const circleRoles = await storage.getRolesByCircle(circle.id);
          allRoles.push(...circleRoles);
        }
        res.json(allRoles);
      }
    } catch (error) {
      console.error("Error fetching organization roles:", error);
      res.status(500).json({ message: "Failed to fetch organization roles" });
    }
  });

  app.get("/api/organizations/:orgId/roles/user", async (req: any, res) => {
    try {
      const organizationId = parseInt(req.params.orgId);
      const userId = "public-user";
      
      const isMember = await storage.isOrganizationMember(organizationId, userId);
      if (!isMember) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const roles = await storage.getUserRoles(userId, organizationId);
      res.json(roles);
    } catch (error) {
      console.error("Error fetching user roles:", error);
      res.status(500).json({ message: "Failed to fetch user roles" });
    }
  });

  app.put("/api/roles/:id", async (req: any, res) => {
    try {
      const roleId = parseInt(req.params.id);
      const userId = "public-user";
      const updates = insertRoleSchema.partial().parse(req.body);
      
      const role = await storage.getRole(roleId);
      if (!role) {
        return res.status(404).json({ message: "Role not found" });
      }
      
      const circle = await storage.getCircle(role.circleId);
      if (!circle) {
        return res.status(404).json({ message: "Circle not found" });
      }
      
      const isMember = await storage.isOrganizationMember(circle.organizationId, userId);
      if (!isMember) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const updatedRole = await storage.updateRole(roleId, updates);
      res.json(updatedRole);
    } catch (error) {
      console.error("Error updating role:", error);
      res.status(400).json({ message: "Failed to update role" });
    }
  });

  app.delete("/api/roles/:id", async (req: any, res) => {
    try {
      const roleId = parseInt(req.params.id);
      const userId = "public-user";
      
      const role = await storage.getRole(roleId);
      if (!role) {
        return res.status(404).json({ message: "Role not found" });
      }
      
      const circle = await storage.getCircle(role.circleId);
      if (!circle) {
        return res.status(404).json({ message: "Circle not found" });
      }
      
      const isMember = await storage.isOrganizationMember(circle.organizationId, userId);
      if (!isMember) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      await storage.deleteRole(roleId);
      res.json({ message: "Role deleted successfully" });
    } catch (error) {
      console.error("Error deleting role:", error);
      res.status(500).json({ message: "Failed to delete role" });
    }
  });

  // Tension routes
  app.post("/api/tensions", async (req: any, res) => {
    try {
      const userId = "public-user";
      const tensionData = insertTensionSchema.parse({
        ...req.body,
        raisedByUserId: userId,
      });
      
      const circle = await storage.getCircle(tensionData.circleId);
      if (!circle) {
        return res.status(404).json({ message: "Circle not found" });
      }
      
      const isMember = await storage.isOrganizationMember(circle.organizationId, userId);
      if (!isMember) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const tension = await storage.createTension(tensionData);
      res.json(tension);
    } catch (error) {
      console.error("Error creating tension:", error);
      res.status(400).json({ message: "Failed to create tension" });
    }
  });

  // AI Assistant endpoint
  app.get("/api/organizations/:orgId/ai-tips", async (req: any, res) => {
    try {
      const organizationId = parseInt(req.params.orgId);
      const userId = "public-user";
      
      const isMember = await storage.isOrganizationMember(organizationId, userId);
      if (!isMember) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const assistant = new HolacracyAssistant(storage);
      const tips = await assistant.generatePersonalizedTips(organizationId, userId);
      
      res.json(tips);
    } catch (error) {
      console.error("Error generating AI tips:", error);
      res.status(500).json({ message: "Failed to generate AI tips" });
    }
  });

  // Constitution Q&A endpoint
  app.post("/api/constitution/ask", async (req: any, res) => {
    try {
      const { question } = req.body;
      
      if (!question || typeof question !== 'string') {
        return res.status(400).json({ message: "Question is required" });
      }
      
      const assistant = new HolacracyAssistant(storage);
      const result = await assistant.answerQuestion(question);
      
      res.json(result);
    } catch (error) {
      console.error("Error answering Constitution question:", error);
      res.status(500).json({ message: "Failed to answer question" });
    }
  });

  // Context page endpoint
  app.get("/api/organizations/:orgId/context", async (req: any, res) => {
    try {
      const contextContent = await storage.getContextContent();
      res.json(contextContent);
    } catch (error) {
      console.error("Error fetching context content:", error);
      res.status(500).json({ message: "Failed to fetch context content" });
    }
  });

  app.get("/api/organizations/:orgId/tensions", async (req: any, res) => {
    try {
      const organizationId = parseInt(req.params.orgId);
      const userId = "public-user";
      
      const isMember = await storage.isOrganizationMember(organizationId, userId);
      if (!isMember) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const tensions = await storage.getTensionsByOrganization(organizationId);
      console.log('Raw tension data:', JSON.stringify(tensions[0], null, 2)); // Debug log
      res.json(tensions);
    } catch (error) {
      console.error("Error fetching tensions:", error);
      res.status(500).json({ message: "Failed to fetch tensions" });
    }
  });

  app.get("/api/circles/:circleId/tensions", async (req: any, res) => {
    try {
      const circleId = parseInt(req.params.circleId);
      const userId = "public-user";
      
      const circle = await storage.getCircle(circleId);
      if (!circle) {
        return res.status(404).json({ message: "Circle not found" });
      }
      
      const isMember = await storage.isOrganizationMember(circle.organizationId, userId);
      if (!isMember) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const tensions = await storage.getTensionsByCircle(circleId);
      res.json(tensions);
    } catch (error) {
      console.error("Error fetching tensions:", error);
      res.status(500).json({ message: "Failed to fetch tensions" });
    }
  });

  app.put("/api/tensions/:id", async (req: any, res) => {
    try {
      const tensionId = parseInt(req.params.id);
      const userId = "public-user";
      const updates = insertTensionSchema.partial().parse(req.body);
      
      const tension = await storage.getTension(tensionId);
      if (!tension) {
        return res.status(404).json({ message: "Tension not found" });
      }
      
      const circle = await storage.getCircle(tension.circleId);
      if (!circle) {
        return res.status(404).json({ message: "Circle not found" });
      }
      
      const isMember = await storage.isOrganizationMember(circle.organizationId, userId);
      if (!isMember) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const updatedTension = await storage.updateTension(tensionId, updates);
      res.json(updatedTension);
    } catch (error) {
      console.error("Error updating tension:", error);
      res.status(400).json({ message: "Failed to update tension" });
    }
  });

  app.delete("/api/tensions/:id", async (req: any, res) => {
    try {
      const tensionId = parseInt(req.params.id);
      const userId = "public-user";
      
      const tension = await storage.getTension(tensionId);
      if (!tension) {
        return res.status(404).json({ message: "Tension not found" });
      }
      
      const circle = await storage.getCircle(tension.circleId);
      if (!circle) {
        return res.status(404).json({ message: "Circle not found" });
      }
      
      const isMember = await storage.isOrganizationMember(circle.organizationId, userId);
      if (!isMember) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      await storage.deleteTension(tensionId);
      res.json({ message: "Tension deleted successfully" });
    } catch (error) {
      console.error("Error deleting tension:", error);
      res.status(500).json({ message: "Failed to delete tension" });
    }
  });

  // Meeting routes
  app.post("/api/meetings", async (req: any, res) => {
    try {
      const userId = "public-user";
      const meetingData = insertMeetingSchema.parse(req.body);
      
      const circle = await storage.getCircle(meetingData.circleId);
      if (!circle) {
        return res.status(404).json({ message: "Circle not found" });
      }
      
      const isMember = await storage.isOrganizationMember(circle.organizationId, userId);
      if (!isMember) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const meeting = await storage.createMeeting(meetingData);
      res.json(meeting);
    } catch (error) {
      console.error("Error creating meeting:", error);
      res.status(400).json({ message: "Failed to create meeting" });
    }
  });

  app.get("/api/organizations/:orgId/meetings", async (req: any, res) => {
    try {
      const organizationId = parseInt(req.params.orgId);
      const userId = "public-user";
      
      const isMember = await storage.isOrganizationMember(organizationId, userId);
      if (!isMember) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const meetings = await storage.getMeetingsByOrganization(organizationId);
      
      // Transform field names from snake_case to camelCase for frontend compatibility
      const transformedMeetings = meetings.map(meeting => ({
        id: meeting.id,
        title: meeting.title,
        circleId: meeting.circleId,
        facilitatorUserId: meeting.facilitatorUserId,
        secretaryUserId: meeting.secretaryUserId,
        scheduledAt: meeting.scheduledAt,
        startedAt: meeting.startedAt,
        endedAt: meeting.endedAt,
        status: meeting.status?.toLowerCase(), // Normalize status to lowercase
        meetingType: meeting.meetingType?.toLowerCase(), // Normalize meetingType to lowercase
        notes: meeting.notes,
        createdAt: meeting.createdAt,
        updatedAt: meeting.updatedAt
      }));
      
      res.json(transformedMeetings);
    } catch (error) {
      console.error("Error fetching meetings:", error);
      res.status(500).json({ message: "Failed to fetch meetings" });
    }
  });

  // Policy routes
  app.post("/api/policies", async (req: any, res) => {
    try {
      const userId = "public-user";
      const policyData = insertPolicySchema.parse({
        ...req.body,
        createdByUserId: userId,
      });
      
      const circle = await storage.getCircle(policyData.circleId);
      if (!circle) {
        return res.status(404).json({ message: "Circle not found" });
      }
      
      const isMember = await storage.isOrganizationMember(circle.organizationId, userId);
      if (!isMember) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const policy = await storage.createPolicy(policyData);
      res.json(policy);
    } catch (error) {
      console.error("Error creating policy:", error);
      res.status(400).json({ message: "Failed to create policy" });
    }
  });

  app.get("/api/organizations/:orgId/policies", async (req: any, res) => {
    try {
      const organizationId = parseInt(req.params.orgId);
      const userId = "public-user";
      
      const isMember = await storage.isOrganizationMember(organizationId, userId);
      if (!isMember) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const policies = await storage.getPoliciesByOrganization(organizationId);
      res.json(policies);
    } catch (error) {
      console.error("Error fetching policies:", error);
      res.status(500).json({ message: "Failed to fetch policies" });
    }
  });

  // Storage mode switching endpoints
  app.get("/api/storage/mode", async (req: any, res) => {
    const mode = process.env.USE_POSTGRESQL_STORAGE === 'true' ? 'postgresql' : 'notion';
    res.json({ mode });
  });

  app.post("/api/storage/switch", async (req: any, res) => {
    try {
      const { mode } = req.body;
      
      if (mode === 'postgresql') {
        process.env.USE_POSTGRESQL_STORAGE = 'true';
        console.log('Switched to PostgreSQL storage - syncing data from Notion...');
        
        // Set a timeout for the sync operation
        const syncPromise = syncService.syncAll();
        const timeoutPromise = new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Sync operation timed out')), 30000) // 30 second timeout
        );
        
        try {
          await Promise.race([syncPromise, timeoutPromise]);
          res.json({ success: true, message: "Switched to PostgreSQL storage and synced data" });
        } catch (syncError) {
          console.warn('Sync operation failed or timed out, but storage mode switched:', syncError);
          res.json({ 
            success: true, 
            message: "Switched to PostgreSQL storage (sync incomplete - data may be stale)",
            warning: "Sync operation timed out - some data may not be current"
          });
        }
      } else {
        process.env.USE_POSTGRESQL_STORAGE = 'false';
        console.log('Switched to Notion storage');
        res.json({ success: true, message: "Switched to Notion storage" });
      }
    } catch (error) {
      console.error("Storage switch failed:", error);
      res.status(500).json({ message: "Failed to switch storage mode" });
    }
  });

  // Sync endpoints for data management
  app.post("/api/sync/manual", async (req: any, res) => {
    try {
      await syncService.syncAll();
      res.json({ success: true, message: "Manual sync completed" });
    } catch (error) {
      console.error("Manual sync failed:", error);
      res.status(500).json({ message: "Sync failed" });
    }
  });

  app.get("/api/sync/status", async (req: any, res) => {
    const status = syncService.getSyncStatus();
    res.json(status);
  });

  app.post("/api/sync/start", async (req: any, res) => {
    const { intervalMinutes = 15 } = req.body;
    syncService.startAutoSync(intervalMinutes);
    res.json({ success: true, message: `Auto-sync started (${intervalMinutes}min intervals)` });
  });

  app.post("/api/sync/stop", async (req: any, res) => {
    syncService.stopAutoSync();
    res.json({ success: true, message: "Auto-sync stopped" });
  });

  // Don't start auto-sync by default - only sync when switching storage modes

  const httpServer = createServer(app);
  return httpServer;
}
