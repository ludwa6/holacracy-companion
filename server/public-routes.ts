import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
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

const DEFAULT_USER_ID = "public-user";
const DEFAULT_ORG_ID = 1;

export async function registerPublicRoutes(app: Express): Promise<Server> {
  // Create default user and organization for public access
  try {
    await storage.upsertUser({
      id: DEFAULT_USER_ID,
      email: "public@holaflow.com",
      firstName: "Public",
      lastName: "User"
    });

    const existingOrgs = await storage.getUserOrganizations(DEFAULT_USER_ID);
    if (existingOrgs.length === 0) {
      await storage.createOrganization({
        name: "Demo Organization",
        description: "Public demonstration of HolaFlow Holacracy platform",
        ownerId: DEFAULT_USER_ID,
      });
    }
  } catch (error) {
    console.log("Default data already exists or creation failed:", error);
  }

  // Organization routes
  app.get("/api/organizations", async (req, res) => {
    try {
      const organizations = await storage.getUserOrganizations(DEFAULT_USER_ID);
      res.json(organizations);
    } catch (error) {
      console.error("Error fetching organizations:", error);
      res.status(500).json({ message: "Failed to fetch organizations" });
    }
  });

  app.get("/api/organizations/:id", async (req, res) => {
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
  app.get("/api/organizations/:orgId/dashboard-stats", async (req, res) => {
    try {
      const organizationId = parseInt(req.params.orgId);
      const stats = await storage.getDashboardStats(organizationId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  // Circle routes
  app.get("/api/organizations/:orgId/circles", async (req, res) => {
    try {
      const organizationId = parseInt(req.params.orgId);
      const circles = await storage.getCirclesByOrganization(organizationId);
      res.json(circles);
    } catch (error) {
      console.error("Error fetching circles:", error);
      res.status(500).json({ message: "Failed to fetch circles" });
    }
  });

  app.post("/api/circles", async (req, res) => {
    try {
      const circleData = insertCircleSchema.parse(req.body);
      const circle = await storage.createCircle(circleData);
      res.json(circle);
    } catch (error) {
      console.error("Error creating circle:", error);
      res.status(400).json({ message: "Failed to create circle" });
    }
  });

  // Role routes
  app.get("/api/organizations/:id/roles", async (req, res) => {
    try {
      const organizationId = parseInt(req.params.id);
      const circles = await storage.getCirclesByOrganization(organizationId);
      
      const allRoles = [];
      for (const circle of circles) {
        const roles = await storage.getRolesByCircle(circle.id);
        allRoles.push(...roles);
      }
      
      res.json(allRoles);
    } catch (error) {
      console.error("Error fetching roles:", error);
      res.status(500).json({ message: "Failed to fetch roles" });
    }
  });

  app.get("/api/circles/:circleId/roles", async (req, res) => {
    try {
      const circleId = parseInt(req.params.circleId);
      const roles = await storage.getRolesByCircle(circleId);
      res.json(roles);
    } catch (error) {
      console.error("Error fetching roles:", error);
      res.status(500).json({ message: "Failed to fetch roles" });
    }
  });

  app.post("/api/roles", async (req, res) => {
    try {
      const roleData = insertRoleSchema.parse(req.body);
      const role = await storage.createRole(roleData);
      res.json(role);
    } catch (error) {
      console.error("Error creating role:", error);
      res.status(400).json({ message: "Failed to create role" });
    }
  });

  // Tension routes
  app.get("/api/organizations/:orgId/tensions", async (req, res) => {
    try {
      const organizationId = parseInt(req.params.orgId);
      const tensions = await storage.getTensionsByOrganization(organizationId);
      res.json(tensions);
    } catch (error) {
      console.error("Error fetching tensions:", error);
      res.status(500).json({ message: "Failed to fetch tensions" });
    }
  });

  app.post("/api/tensions", async (req, res) => {
    try {
      const tensionData = insertTensionSchema.parse(req.body);
      const tension = await storage.createTension(tensionData);
      res.json(tension);
    } catch (error) {
      console.error("Error creating tension:", error);
      res.status(400).json({ message: "Failed to create tension" });
    }
  });

  // Meeting routes
  app.get("/api/organizations/:orgId/meetings", async (req, res) => {
    try {
      const organizationId = parseInt(req.params.orgId);
      const meetings = await storage.getMeetingsByOrganization(organizationId);
      res.json(meetings);
    } catch (error) {
      console.error("Error fetching meetings:", error);
      res.status(500).json({ message: "Failed to fetch meetings" });
    }
  });

  app.post("/api/meetings", async (req, res) => {
    try {
      const meetingData = insertMeetingSchema.parse(req.body);
      const meeting = await storage.createMeeting(meetingData);
      res.json(meeting);
    } catch (error) {
      console.error("Error creating meeting:", error);
      res.status(400).json({ message: "Failed to create meeting" });
    }
  });

  // Policy routes
  app.get("/api/organizations/:orgId/policies", async (req, res) => {
    try {
      const organizationId = parseInt(req.params.orgId);
      const policies = await storage.getPoliciesByOrganization(organizationId);
      res.json(policies);
    } catch (error) {
      console.error("Error fetching policies:", error);
      res.status(500).json({ message: "Failed to fetch policies" });
    }
  });

  app.post("/api/policies", async (req, res) => {
    try {
      const policyData = insertPolicySchema.parse(req.body);
      const policy = await storage.createPolicy(policyData);
      res.json(policy);
    } catch (error) {
      console.error("Error creating policy:", error);
      res.status(400).json({ message: "Failed to create policy" });
    }
  });

  // AI Assistant routes
  app.get("/api/organizations/:orgId/ai-tips", async (req, res) => {
    try {
      const organizationId = parseInt(req.params.orgId);
      const assistant = new HolacracyAssistant(storage);
      const tips = await assistant.generatePersonalizedTips(organizationId, DEFAULT_USER_ID);
      res.json(tips);
    } catch (error) {
      console.error("Error generating AI tips:", error);
      res.status(500).json({ message: "Failed to generate AI tips" });
    }
  });

  app.post("/api/constitution/ask", async (req, res) => {
    try {
      const { question } = req.body;
      const assistant = new HolacracyAssistant(storage);
      const response = await assistant.answerQuestion(question);
      res.json(response);
    } catch (error) {
      console.error("Error answering constitution question:", error);
      res.status(500).json({ message: "Failed to answer question" });
    }
  });

  // Storage and sync routes
  app.get("/api/storage/mode", async (req, res) => {
    res.json({ mode: process.env.NODE_ENV === 'production' ? 'postgresql' : 'notion' });
  });

  app.post("/api/storage/switch", async (req, res) => {
    res.json({ message: "Storage switching disabled in public mode" });
  });

  app.post("/api/sync/manual", async (req, res) => {
    try {
      await syncService.performManualSync();
      res.json({ message: "Manual sync completed" });
    } catch (error) {
      console.error("Manual sync failed:", error);
      res.status(500).json({ message: "Manual sync failed" });
    }
  });

  app.get("/api/sync/status", async (req, res) => {
    res.json(syncService.getStatus());
  });

  const httpServer = createServer(app);
  return httpServer;
}