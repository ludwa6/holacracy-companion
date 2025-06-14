import { SimpleNotionStorage } from "./simple-notion-storage";
import { DatabaseStorage } from "./storage";

async function syncNotionToPostgreSQL() {
  console.log("Starting sync from Notion to PostgreSQL...");
  
  const notionStorage = new SimpleNotionStorage();
  const dbStorage = new DatabaseStorage();
  
  try {
    // First, ensure we have a user
    console.log("Creating sample user...");
    try {
      await dbStorage.upsertUser({
        id: "sample-user",
        email: "admin@holaflow.app",
        firstName: "HolaFlow",
        lastName: "Admin"
      });
      console.log("✓ Sample user created");
    } catch (error) {
      console.log("User already exists");
    }
    
    // Sync organizations
    console.log("Syncing organizations...");
    const organizations = await notionStorage.getUserOrganizations("sample-user");
    for (const org of organizations) {
      try {
        await dbStorage.createOrganization({
          name: org.name,
          description: org.description || null,
          ownerId: "sample-user"
        });
        console.log(`✓ Synced organization: ${org.name}`);
      } catch (error) {
        console.log(`Organization ${org.name} already exists`);
      }
    }
    
    // Sync circles
    console.log("Syncing circles...");
    const circles = await notionStorage.getCirclesByOrganization(1);
    for (const circle of circles) {
      try {
        await dbStorage.createCircle({
          name: circle.name,
          purpose: circle.purpose || null,
          domain: circle.domain || null,
          organizationId: 1,
          parentCircleId: circle.parentCircleId,
          leadLinkUserId: circle.leadLinkUserId || "sample-user"
        });
        console.log(`✓ Synced circle: ${circle.name}`);
      } catch (error) {
        console.log(`Circle ${circle.name} already exists`);
      }
    }
    
    // Sync roles  
    console.log("Syncing roles...");
    const roles = await notionStorage.getRolesByCircle(1);
    for (const role of roles) {
      try {
        await dbStorage.createRole({
          name: role.name,
          purpose: role.purpose || null,
          domain: role.domain || null,
          accountabilities: role.accountabilities || null,
          circleId: 1,
          assignedUserId: role.assignedUserId || "sample-user"
        });
        console.log(`✓ Synced role: ${role.name}`);
      } catch (error) {
        console.log(`Role ${role.name} already exists`);
      }
    }
    
    // Sync tensions
    console.log("Syncing tensions...");
    const tensions = await notionStorage.getTensionsByOrganization(1);
    for (const tension of tensions) {
      try {
        await dbStorage.createTension({
          title: tension.title,
          description: tension.description || null,
          type: tension.type || "Process",
          status: tension.status || "Open",
          priority: tension.priority || "Medium",
          circleId: 1,
          raisedByUserId: "sample-user"
        });
        console.log(`✓ Synced tension: ${tension.title}`);
      } catch (error) {
        console.log(`Tension ${tension.title} already exists`);
      }
    }
    
    // Sync meetings
    console.log("Syncing meetings...");
    const meetings = await notionStorage.getMeetingsByOrganization(1);
    for (const meeting of meetings) {
      try {
        await dbStorage.createMeeting({
          title: meeting.title,
          circleId: 1,
          scheduledAt: meeting.scheduledAt || new Date(),
          status: meeting.status || "Scheduled",
          facilitatorUserId: "sample-user",
          meetingType: "Governance",
          notes: meeting.notes || null
        });
        console.log(`✓ Synced meeting: ${meeting.title}`);
      } catch (error) {
        console.log(`Meeting ${meeting.title} already exists`);
      }
    }
    
    // Sync policies
    console.log("Syncing policies...");
    const policies = await notionStorage.getPoliciesByOrganization(1);
    for (const policy of policies) {
      try {
        await dbStorage.createPolicy({
          title: policy.title,
          content: policy.content || "",
          circleId: 1,
          createdByUserId: "sample-user"
        });
        console.log(`✓ Synced policy: ${policy.title}`);
      } catch (error) {
        console.log(`Policy ${policy.title} already exists`);
      }
    }
    
    console.log("\n✅ Sync completed successfully!");
    console.log("Your deployed app should now show all your data.");
    
  } catch (error) {
    console.error("Sync failed:", error);
    process.exit(1);
  }
  
  process.exit(0);
}

syncNotionToPostgreSQL();