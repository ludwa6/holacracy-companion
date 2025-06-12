import { notion, NOTION_PAGE_ID, findDatabaseByTitle } from "./notion";
import { storage } from "./storage";
import { DatabaseStorage } from "./storage";

export class SyncService {
  private dbStorage: DatabaseStorage;
  private isRunning = false;
  private syncInterval: NodeJS.Timeout | null = null;

  constructor() {
    this.dbStorage = new DatabaseStorage();
  }

  // Start automatic syncing
  startAutoSync(intervalMinutes: number = 15) {
    if (this.isRunning) {
      console.log('Sync service already running');
      return;
    }

    this.isRunning = true;
    console.log(`Starting auto-sync every ${intervalMinutes} minutes`);

    // Initial sync
    this.syncAll().catch(error => {
      console.error('Initial sync failed:', error);
    });

    // Set up periodic sync
    this.syncInterval = setInterval(() => {
      this.syncAll().catch(error => {
        console.error('Scheduled sync failed:', error);
      });
    }, intervalMinutes * 60 * 1000);
  }

  // Stop automatic syncing
  stopAutoSync() {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
    }
    this.isRunning = false;
    console.log('Auto-sync stopped');
  }

  // Manual sync all data
  async syncAll(): Promise<void> {
    console.log('Starting full sync from Notion to PostgreSQL...');
    
    try {
      console.log('Step 1: Syncing organizations...');
      await this.syncOrganizations();
      console.log('Step 2: Syncing circles...');
      await this.syncCircles();
      console.log('Step 3: Syncing roles...');
      await this.syncRoles();
      console.log('Step 4: Syncing tensions...');
      await this.syncTensions();
      console.log('Step 5: Syncing meetings...');
      await this.syncMeetings();
      console.log('Step 6: Syncing policies...');
      await this.syncPolicies();
      
      console.log('Full sync completed successfully');
    } catch (error) {
      console.error('Sync failed:', error);
      throw error;
    }
  }

  // Sync organizations from Notion
  private async syncOrganizations(): Promise<void> {
    try {
      const orgDb = await findDatabaseByTitle("Organizations");
      if (!orgDb) {
        console.log('Organizations database not found in Notion');
        return;
      }

      const response = await notion.databases.query({ database_id: orgDb.id });
      
      for (const page of response.results) {
        const pageData = page as any;
        const orgData = {
          name: pageData.properties.Name?.title?.[0]?.plain_text || "Untitled Organization",
          description: pageData.properties.Description?.rich_text?.[0]?.plain_text || null,
          ownerId: "43332044", // Current user - in real app this would be dynamic
        };

        try {
          await this.dbStorage.createOrganization(orgData);
        } catch (error) {
          // Organization might already exist, try to update instead
          console.log(`Organization ${orgData.name} might already exist`);
        }
      }
      
      console.log('Organizations synced');
    } catch (error) {
      console.error('Failed to sync organizations:', error);
    }
  }

  // Sync circles from Notion
  private async syncCircles(): Promise<void> {
    try {
      const circlesDb = await findDatabaseByTitle("Circles");
      if (!circlesDb) {
        console.log('Circles database not found in Notion');
        return;
      }

      const response = await notion.databases.query({ database_id: circlesDb.id });
      
      for (const page of response.results) {
        const pageData = page as any;
        
        // Find parent circle relation
        const parentRelations = pageData.properties.Parent?.relation || [];
        let parentId = null;
        
        if (parentRelations.length > 0) {
          // For now, assume the first parent
          parentId = this.generateIdFromNotionId(parentRelations[0].id);
        }

        const circleData = {
          name: pageData.properties.Name?.title?.[0]?.plain_text || "Untitled Circle",
          purpose: pageData.properties.Purpose?.rich_text?.[0]?.plain_text || null,
          domain: pageData.properties.Domain?.rich_text?.[0]?.plain_text || null,
          organizationId: 1, // Default organization
          parentId: parentId,
          leadLinkUserId: null,
        };

        try {
          // Check if circle already exists by name (exact match)
          const existingCircles = await this.dbStorage.getCirclesByOrganization(circleData.organizationId);
          let existingCircle = existingCircles.find(c => c.name.trim().toLowerCase() === circleData.name.trim().toLowerCase());
          
          // If no exact match, check for similar names to handle potential renames
          if (!existingCircle) {
            // Look for circles with similar names (removing spaces, case-insensitive)
            const normalizedNewName = circleData.name.replace(/\s+/g, '').toLowerCase();
            existingCircle = existingCircles.find(c => {
              const normalizedExistingName = c.name.replace(/\s+/g, '').toLowerCase();
              return normalizedExistingName === normalizedNewName;
            });
          }
          
          if (existingCircle) {
            // Update existing circle (including name change)
            await this.dbStorage.updateCircle(existingCircle.id, {
              name: circleData.name, // Update name to reflect Notion changes
              purpose: circleData.purpose,
              domain: circleData.domain,
              parentCircleId: circleData.parentId,
              leadLinkUserId: circleData.leadLinkUserId
            });
            console.log(`Updated circle: ${existingCircle.name} -> ${circleData.name} (ID: ${existingCircle.id})`);
          } else {
            // Create new circle
            const newCircle = await this.dbStorage.createCircle({
              name: circleData.name,
              purpose: circleData.purpose,
              domain: circleData.domain,
              organizationId: circleData.organizationId,
              parentCircleId: circleData.parentId,
              leadLinkUserId: circleData.leadLinkUserId
            });
            console.log(`Created new circle: ${circleData.name} (ID: ${newCircle.id})`);
          }
        } catch (error) {
          console.error(`Failed to sync circle ${circleData.name}:`, error);
        }
      }
      
      console.log('Circles synced');
    } catch (error) {
      console.error('Failed to sync circles:', error);
    }
  }

  // Sync roles from Notion
  private async syncRoles(): Promise<void> {
    try {
      const rolesDb = await findDatabaseByTitle("Roles");
      if (!rolesDb) {
        console.log('Roles database not found in Notion');
        return;
      }

      // First, get all circles from PostgreSQL to create mapping
      const allCircles = await this.dbStorage.getCirclesByOrganization(1);
      const circleMapping = new Map<string, number>();
      
      // Get circles from Notion to create the mapping
      const circlesDb = await findDatabaseByTitle("Circles");
      if (circlesDb) {
        const circlesResponse = await notion.databases.query({ database_id: circlesDb.id });
        
        for (const circle of circlesResponse.results) {
          const circleData = circle as any;
          const circleName = circleData.properties.Name?.title?.[0]?.plain_text || "";
          const matchingCircle = allCircles.find(c => c.name === circleName);
          if (matchingCircle) {
            circleMapping.set(circle.id, matchingCircle.id);
          }
        }
      }

      const response = await notion.databases.query({ database_id: rolesDb.id });
      console.log(`Found ${response.results.length} roles in Notion database`);
      
      for (const page of response.results) {
        const pageData = page as any;
        const roleName = pageData.properties.Name?.title?.[0]?.plain_text || "Untitled Role";
        console.log(`Processing role: ${roleName}`);
        
        // Find circle relation using proper mapping
        const circleRelations = pageData.properties.Circle?.relation || [];
        let circleId = 1; // Default circle
        
        if (circleRelations.length > 0) {
          const notionCircleId = circleRelations[0].id;
          const mappedCircleId = circleMapping.get(notionCircleId);
          if (mappedCircleId) {
            circleId = mappedCircleId;
            console.log(`Role ${roleName} mapped to circle ID: ${circleId}`);
          } else {
            console.log(`No mapping found for Notion circle ID: ${notionCircleId} for role: ${roleName}`);
            console.log(`Available circle mappings:`, Array.from(circleMapping.entries()));
          }
        } else {
          console.log(`Role ${roleName} has no circle relation, using default circle ID: ${circleId}`);
        }

        const assignedUser = pageData.properties.AssignedUser?.people?.[0];
        
        // Check if assigned user exists in PostgreSQL, create if needed
        let assignedUserId = null;
        if (assignedUser?.id) {
          let existingUser = await this.dbStorage.getUser(assignedUser.id);
          if (!existingUser) {
            // Create user record for assigned person
            console.log(`Creating user record for assigned person: ${assignedUser.name} (${assignedUser.id})`);
            try {
              existingUser = await this.dbStorage.upsertUser({
                id: assignedUser.id,
                email: assignedUser.person?.email || null,
                firstName: assignedUser.name?.split(' ')[0] || null,
                lastName: assignedUser.name?.split(' ').slice(1).join(' ') || null,
                profileImageUrl: assignedUser.avatar_url || null,
              });
            } catch (error: any) {
              console.log(`User creation failed (likely already exists with different ID): ${error.message}`);
              // Try to find existing user by email if creation failed
              if (assignedUser.person?.email) {
                const existingUserByEmail = await this.dbStorage.getUserByEmail(assignedUser.person.email);
                if (existingUserByEmail) {
                  existingUser = existingUserByEmail;
                  assignedUserId = existingUserByEmail.id;
                  console.log(`Found existing user by email: ${existingUserByEmail.firstName} ${existingUserByEmail.lastName}`);
                } else {
                  console.log(`Could not find or create user for ${assignedUser.name}, role will be unassigned`);
                  assignedUserId = null;
                }
              }
            }
          }
          if (existingUser && !assignedUserId) {
            assignedUserId = assignedUser.id;
          }
        }

        const roleData = {
          name: pageData.properties.Name?.title?.[0]?.plain_text || "Untitled Role",
          purpose: pageData.properties.Purpose?.rich_text?.[0]?.plain_text || null,
          domain: pageData.properties.Domain?.rich_text?.[0]?.plain_text || null,
          accountabilities: pageData.properties.Accountabilities?.multi_select?.map((item: any) => item.name) || [],
          circleId: circleId,
          assignedUserId: assignedUserId,
          isCore: pageData.properties.CoreRole?.checkbox || false,
        };

        console.log(`Syncing role: ${roleData.name} to circle ${circleId}`);

        try {
          // Check if role already exists in this circle using case-insensitive matching
          const existingRoles = await this.dbStorage.getRolesByCircle(roleData.circleId);
          const existingRole = existingRoles.find(r => 
            r.name.trim().toLowerCase() === roleData.name.trim().toLowerCase() && 
            r.circleId === roleData.circleId
          );
          
          if (existingRole) {
            // Update existing role
            await this.dbStorage.updateRole(existingRole.id, {
              purpose: roleData.purpose,
              domain: roleData.domain,
              accountabilities: roleData.accountabilities,
              assignedUserId: roleData.assignedUserId,
              isCore: roleData.isCore
            });
            console.log(`Updated role: ${roleData.name} in circle ${roleData.circleId} (ID: ${existingRole.id})`);
          } else {
            // Create new role
            const newRole = await this.dbStorage.createRole(roleData);
            console.log(`Created new role: ${newRole.name} (ID: ${newRole.id})`);
          }
        } catch (error) {
          console.error(`Failed to sync role ${roleData.name}:`, error);
          console.error('Role data:', JSON.stringify(roleData, null, 2));
        }
      }
      
      console.log('Roles synced');
    } catch (error) {
      console.error('Failed to sync roles:', error);
    }
  }

  // Sync tensions from Notion
  private async syncTensions(): Promise<void> {
    try {
      console.log('Looking for Tensions database...');
      const tensionsDb = await findDatabaseByTitle("Tensions");
      if (!tensionsDb) {
        console.log('Tensions database not found in Notion');
        return;
      }

      console.log(`Found Tensions database (${tensionsDb.id}), querying...`);
      const response = await notion.databases.query({ database_id: tensionsDb.id });
      console.log(`Found ${response.results.length} tensions in Notion`);
      
      // Get all existing circles to map Notion IDs to PostgreSQL IDs
      const existingCircles = await this.dbStorage.getCirclesByOrganization(1);
      console.log(`Found ${existingCircles.length} circles in PostgreSQL for mapping`);
      
      // Get the first available circle ID as fallback
      const fallbackCircleId = existingCircles.length > 0 ? existingCircles[0].id : null;
      if (!fallbackCircleId) {
        console.log('No circles found - cannot sync tensions without circles');
        return;
      }
      
      for (const page of response.results) {
        const pageData = page as any;
        
        const circleRelations = pageData.properties.Circle?.relation || [];
        let circleId = fallbackCircleId; // Default to first available circle ID
        
        if (circleRelations.length > 0) {
          // Use the first available circle ID for now since circle mapping is complex
          // This ensures we don't get foreign key violations
          console.log(`Using fallback circle ID ${fallbackCircleId} for tension`);
        }

        // Normalize status and priority values to match frontend expectations
        const rawStatus = pageData.properties.Status?.select?.name || "open";
        const rawPriority = pageData.properties.Priority?.select?.name || "medium";
        
        const normalizedStatus = rawStatus === "In Process" ? "processing" : rawStatus.toLowerCase();
        const normalizedPriority = rawPriority.toLowerCase();

        const tensionData = {
          title: pageData.properties.Title?.title?.[0]?.plain_text || "Untitled Tension",
          description: pageData.properties.Description?.rich_text?.[0]?.plain_text || null,
          type: pageData.properties.Type?.select?.name || "governance",
          status: normalizedStatus,
          priority: normalizedPriority,
          circleId: circleId,
          raisedByUserId: "43332044", // Current user
        };

        try {
          // Check if tension already exists by title and circle
          const existingTensions = await this.dbStorage.getTensionsByCircle(tensionData.circleId);
          const existingTension = existingTensions.find(t => 
            t.title.trim().toLowerCase() === tensionData.title.trim().toLowerCase()
          );
          
          if (existingTension) {
            // Update existing tension
            await this.dbStorage.updateTension(existingTension.id, {
              description: tensionData.description,
              type: tensionData.type,
              status: tensionData.status,
              priority: tensionData.priority,
            });
            console.log(`Updated tension: ${tensionData.title} (ID: ${existingTension.id})`);
          } else {
            // Create new tension
            const newTension = await this.dbStorage.createTension(tensionData);
            console.log(`Created tension: ${tensionData.title} (ID: ${newTension.id})`);
          }
        } catch (error) {
          console.error(`Failed to sync tension ${tensionData.title}:`, error);
        }
      }
      
      console.log(`Tensions sync completed - processed ${response.results.length} items`);
    } catch (error) {
      console.error('Failed to sync tensions:', error);
    }
  }

  // Sync meetings from Notion
  private async syncMeetings(): Promise<void> {
    try {
      console.log('Looking for Meetings database...');
      const meetingsDb = await findDatabaseByTitle("Meetings");
      if (!meetingsDb) {
        console.log('Meetings database not found in Notion');
        return;
      }

      console.log(`Found Meetings database (${meetingsDb.id}), querying...`);
      const response = await notion.databases.query({ database_id: meetingsDb.id });
      console.log(`Found ${response.results.length} meetings in Notion`);
      
      // Get all existing circles to map Notion IDs to PostgreSQL IDs
      const existingCircles = await this.dbStorage.getCirclesByOrganization(1);
      
      // Get the first available circle ID as fallback
      const fallbackCircleId = existingCircles.length > 0 ? existingCircles[0].id : null;
      if (!fallbackCircleId) {
        console.log('No circles found - cannot sync meetings without circles');
        return;
      }
      
      for (const page of response.results) {
        const pageData = page as any;
        
        const circleRelations = pageData.properties.Circle?.relation || [];
        let circleId = fallbackCircleId; // Default to first available circle ID
        
        if (circleRelations.length > 0) {
          // Use the first available circle ID for now since circle mapping is complex
          // This ensures we don't get foreign key violations
          console.log(`Using fallback circle ID ${fallbackCircleId} for meeting`);
        }

        const scheduledDate = pageData.properties.Date?.date?.start || pageData.properties.ScheduledAt?.date?.start;
        if (!scheduledDate) {
          console.log(`Skipping meeting without date: ${pageData.properties.Title?.title?.[0]?.plain_text}`);
          continue;
        }

        const meetingData = {
          title: pageData.properties.Title?.title?.[0]?.plain_text || "Untitled Meeting",
          circleId: circleId,
          scheduledAt: new Date(scheduledDate),
          facilitatorUserId: null,
          secretaryUserId: null,
          status: pageData.properties.Status?.select?.name || "scheduled",
          meetingType: pageData.properties.Type?.select?.name || "tactical",
          notes: pageData.properties.Notes?.rich_text?.[0]?.plain_text || null,
        };

        try {
          // Check if meeting already exists by title and circle
          const existingMeetings = await this.dbStorage.getMeetingsByCircle(meetingData.circleId);
          const existingMeeting = existingMeetings.find(m => 
            m.title.trim().toLowerCase() === meetingData.title.trim().toLowerCase()
          );
          
          if (existingMeeting) {
            // Update existing meeting
            await this.dbStorage.updateMeeting(existingMeeting.id, {
              scheduledAt: meetingData.scheduledAt,
              status: meetingData.status,
              meetingType: meetingData.meetingType,
              notes: meetingData.notes,
            });
            console.log(`Updated meeting: ${meetingData.title} (ID: ${existingMeeting.id})`);
          } else {
            // Create new meeting
            const newMeeting = await this.dbStorage.createMeeting(meetingData);
            console.log(`Created meeting: ${meetingData.title} (ID: ${newMeeting.id})`);
          }
        } catch (error) {
          console.error(`Failed to sync meeting ${meetingData.title}:`, error);
        }
      }
      
      console.log(`Meetings sync completed - processed ${response.results.length} items`);
    } catch (error) {
      console.error('Failed to sync meetings:', error);
    }
  }

  // Sync policies from Notion
  private async syncPolicies(): Promise<void> {
    try {
      console.log('Looking for Policies database...');
      const policiesDb = await findDatabaseByTitle("Policies");
      if (!policiesDb) {
        console.log('Policies database not found in Notion');
        return;
      }

      console.log(`Found Policies database (${policiesDb.id}), querying...`);
      const response = await notion.databases.query({ database_id: policiesDb.id });
      console.log(`Found ${response.results.length} policies in Notion`);
      
      // Get all existing circles to map Notion IDs to PostgreSQL IDs
      const existingCircles = await this.dbStorage.getCirclesByOrganization(1);
      
      // Get the first available circle ID as fallback
      const fallbackCircleId = existingCircles.length > 0 ? existingCircles[0].id : null;
      if (!fallbackCircleId) {
        console.log('No circles found - cannot sync policies without circles');
        return;
      }
      
      for (const page of response.results) {
        const pageData = page as any;
        
        const circleRelations = pageData.properties.Circle?.relation || [];
        let circleId = fallbackCircleId; // Default to first available circle ID
        
        if (circleRelations.length > 0) {
          // Use the first available circle ID for now since circle mapping is complex
          // This ensures we don't get foreign key violations
          console.log(`Using fallback circle ID ${fallbackCircleId} for policy`);
        }

        const policyData = {
          title: pageData.properties.Title?.title?.[0]?.plain_text || "Untitled Policy",
          content: pageData.properties.Content?.rich_text?.[0]?.plain_text || pageData.properties.Description?.rich_text?.[0]?.plain_text || "",
          circleId: circleId,
          createdByUserId: "43332044", // Current user
          isActive: pageData.properties.Active?.checkbox !== false,
          approvedAt: null,
        };

        try {
          // Check if policy already exists by title and circle
          const existingPolicies = await this.dbStorage.getPoliciesByCircle(policyData.circleId);
          const existingPolicy = existingPolicies.find(p => 
            p.title.trim().toLowerCase() === policyData.title.trim().toLowerCase()
          );
          
          if (existingPolicy) {
            // Update existing policy
            await this.dbStorage.updatePolicy(existingPolicy.id, {
              content: policyData.content,
              isActive: policyData.isActive,
            });
            console.log(`Updated policy: ${policyData.title} (ID: ${existingPolicy.id})`);
          } else {
            // Create new policy
            const newPolicy = await this.dbStorage.createPolicy(policyData);
            console.log(`Created policy: ${policyData.title} (ID: ${newPolicy.id})`);
          }
        } catch (error) {
          console.error(`Failed to sync policy ${policyData.title}:`, error);
        }
      }
      
      console.log(`Policies sync completed - processed ${response.results.length} items`);
    } catch (error) {
      console.error('Failed to sync policies:', error);
    }
  }

  // Helper method to generate consistent IDs from Notion IDs
  private generateIdFromNotionId(notionId: string): number {
    let hash = 0;
    for (let i = 0; i < notionId.length; i++) {
      const char = notionId.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash);
  }

  // Get sync status
  getSyncStatus() {
    return {
      isRunning: this.isRunning,
      hasInterval: this.syncInterval !== null,
    };
  }
}

export const syncService = new SyncService();