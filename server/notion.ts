import { Client } from "@notionhq/client";

// Initialize Notion client
export const notion = new Client({
    auth: process.env.NOTION_INTEGRATION_SECRET!,
});

// Extract the page ID from the Notion page URL
function extractPageIdFromUrl(pageUrl: string): string {
    const match = pageUrl.match(/([a-f0-9]{32})(?:[?#]|$)/i);
    if (match && match[1]) {
        return match[1];
    }

    throw Error("Failed to extract page ID");
}

export const NOTION_PAGE_ID = extractPageIdFromUrl(process.env.NOTION_PAGE_URL!);

/**
 * Lists all child databases contained within NOTION_PAGE_ID
 */
export async function getNotionDatabases() {
    const childDatabases = [];

    try {
        let hasMore = true;
        let startCursor: string | undefined = undefined;

        while (hasMore) {
            const response = await notion.blocks.children.list({
                block_id: NOTION_PAGE_ID,
                start_cursor: startCursor,
            });

            for (const block of response.results) {
                if ('type' in block && block.type === "child_database") {
                    try {
                        const databaseInfo = await notion.databases.retrieve({
                            database_id: block.id,
                        });
                        childDatabases.push(databaseInfo);
                    } catch (error) {
                        console.error(`Error retrieving database ${block.id}:`, error);
                    }
                }
            }

            hasMore = response.has_more;
            startCursor = response.next_cursor || undefined;
        }

        return childDatabases;
    } catch (error) {
        console.error("Error listing child databases:", error);
        throw error;
    }
}

// Find database by title
export async function findDatabaseByTitle(title: string) {
    const databases = await getNotionDatabases();

    for (const db of databases) {
        const dbData = db as any;
        if (dbData.title && Array.isArray(dbData.title) && dbData.title.length > 0) {
            const dbTitle = dbData.title[0]?.plain_text?.toLowerCase() || "";
            if (dbTitle === title.toLowerCase()) {
                return dbData;
            }
        }
    }

    return null;
}

// Create database if it doesn't exist
export async function createDatabaseIfNotExists(title: string, properties: any) {
    const existingDb = await findDatabaseByTitle(title);
    if (existingDb) {
        return existingDb;
    }
    return await notion.databases.create({
        parent: {
            type: "page_id",
            page_id: NOTION_PAGE_ID
        },
        title: [
            {
                type: "text",
                text: {
                    content: title
                }
            }
        ],
        properties
    });
}

// Get organizations from Notion
export async function getOrganizations() {
    const db = await findDatabaseByTitle("Organizations");
    if (!db) return [];

    const response = await notion.databases.query({
        database_id: db.id,
    });

    return response.results.map((page: any) => ({
        id: parseInt(page.properties.ID?.unique_id?.number || "0"),
        notionId: page.id,
        name: page.properties.Name?.title?.[0]?.plain_text || "",
        description: page.properties.Description?.rich_text?.[0]?.plain_text || "",
        isActive: page.properties.Active?.checkbox || true,
        createdAt: new Date(page.created_time),
        updatedAt: new Date(page.last_edited_time),
    }));
}

// Get circles from Notion
export async function getCircles(organizationId?: number) {
    const db = await findDatabaseByTitle("Circles");
    if (!db) return [];

    let filter = undefined;
    if (organizationId) {
        const orgNotionId = await getOrganizationNotionId(organizationId);
        if (orgNotionId) {
            filter = {
                property: "Organization",
                relation: {
                    contains: orgNotionId
                }
            };
        }
    }

    const response = await notion.databases.query({
        database_id: db.id,
        filter: filter,
    });

    const results = [];
    for (const page of response.results) {
        const pageData = page as any;
        const parentCircleNotionId = pageData.properties.ParentCircle?.relation?.[0]?.id;
        const parentCircleId = parentCircleNotionId ? await getCircleIdByNotionId(parentCircleNotionId) : null;
        
        results.push({
            id: parseInt(pageData.properties.ID?.unique_id?.number || "0"),
            notionId: pageData.id,
            name: pageData.properties.Name?.title?.[0]?.plain_text || "",
            purpose: pageData.properties.Purpose?.rich_text?.[0]?.plain_text || "",
            domain: pageData.properties.Domain?.rich_text?.[0]?.plain_text || "",
            organizationId: organizationId || 1,
            parentCircleId: parentCircleId,
            leadLinkUserId: pageData.properties.LeadLink?.people?.[0]?.id || null,
            isActive: pageData.properties.Active?.checkbox || true,
            createdAt: new Date(pageData.created_time),
            updatedAt: new Date(pageData.last_edited_time),
        });
    }
    
    return results;
}

// Helper function to get organization Notion ID by ID
async function getOrganizationNotionId(id: number): Promise<string> {
    const orgs = await getOrganizations();
    const org = orgs.find(o => o.id === id);
    return org?.notionId || "";
}

// Helper function to get circle ID by Notion ID
async function getCircleIdByNotionId(notionId: string): Promise<number | null> {
    const circles = await getCircles();
    const circle = circles.find(c => c.notionId === notionId);
    return circle?.id || null;
}

// Get roles from Notion
export async function getRoles(circleId?: number) {
    const db = await findDatabaseByTitle("Roles");
    if (!db) return [];

    const filter = circleId ? {
        property: "Circle",
        relation: {
            contains: await getCircleNotionId(circleId)
        }
    } : undefined;

    const response = await notion.databases.query({
        database_id: db.id,
        filter: filter,
    });

    return response.results.map((page: any) => ({
        id: parseInt(page.properties.ID?.unique_id?.number || "0"),
        notionId: page.id,
        name: page.properties.Name?.title?.[0]?.plain_text || "",
        purpose: page.properties.Purpose?.rich_text?.[0]?.plain_text || "",
        domain: page.properties.Domain?.rich_text?.[0]?.plain_text || "",
        accountabilities: page.properties.Accountabilities?.multi_select?.map((item: any) => item.name) || [],
        circleId: circleId || 1,
        assignedUserId: page.properties.AssignedUser?.people?.[0]?.id || null,
        isCore: page.properties.CoreRole?.checkbox || false,
        isActive: page.properties.Active?.checkbox || true,
        createdAt: new Date(page.created_time),
        updatedAt: new Date(page.last_edited_time),
    }));
}

// Helper function to get circle Notion ID by ID
async function getCircleNotionId(id: number): Promise<string> {
    const circles = await getCircles();
    const circle = circles.find(c => c.id === id);
    return circle?.notionId || "";
}

// Get tensions from Notion
export async function getTensions(circleId?: number) {
    const db = await findDatabaseByTitle("Tensions");
    if (!db) return [];

    const filter = circleId ? {
        property: "Circle",
        relation: {
            contains: await getCircleNotionId(circleId)
        }
    } : undefined;

    const response = await notion.databases.query({
        database_id: db.id,
        filter: filter,
    });

    return response.results.map((page: any) => ({
        id: parseInt(page.properties.ID?.unique_id?.number || "0"),
        notionId: page.id,
        title: page.properties.Title?.title?.[0]?.plain_text || "",
        description: page.properties.Description?.rich_text?.[0]?.plain_text || "",
        priority: page.properties.Priority?.select?.name || "Medium",
        status: page.properties.Status?.select?.name || "Open",
        circleId: circleId || 1,
        raisedByUserId: page.properties.RaisedBy?.people?.[0]?.id || "",
        resolvedAt: page.properties.ResolvedAt?.date?.start ? 
            new Date(page.properties.ResolvedAt.date.start) : null,
        createdAt: new Date(page.created_time),
        updatedAt: new Date(page.last_edited_time),
    }));
}

// Get meetings from Notion
export async function getMeetings(circleId?: number) {
    const db = await findDatabaseByTitle("Meetings");
    if (!db) return [];

    const filter = circleId ? {
        property: "Circle",
        relation: {
            contains: await getCircleNotionId(circleId)
        }
    } : undefined;

    const response = await notion.databases.query({
        database_id: db.id,
        filter: filter,
    });

    return response.results.map((page: any) => ({
        id: parseInt(page.properties.ID?.unique_id?.number || "0"),
        notionId: page.id,
        title: page.properties.Title?.title?.[0]?.plain_text || "",
        circleId: circleId || 1,
        scheduledAt: new Date(page.properties.ScheduledAt?.date?.start || page.created_time),
        startedAt: page.properties.StartedAt?.date?.start ? 
            new Date(page.properties.StartedAt.date.start) : null,
        endedAt: page.properties.EndedAt?.date?.start ? 
            new Date(page.properties.EndedAt.date.start) : null,
        status: page.properties.Status?.select?.name || "Scheduled",
        meetingType: page.properties.Type?.select?.name || "Governance",
        notes: page.properties.Notes?.rich_text?.[0]?.plain_text || "",
        createdAt: new Date(page.created_time),
        updatedAt: new Date(page.last_edited_time),
    }));
}

// Get policies from Notion
export async function getPolicies(circleId?: number) {
    const db = await findDatabaseByTitle("Policies");
    if (!db) return [];

    const filter = circleId ? {
        property: "Circle",
        relation: {
            contains: await getCircleNotionId(circleId)
        }
    } : undefined;

    const response = await notion.databases.query({
        database_id: db.id,
        filter: filter,
    });

    return response.results.map((page: any) => ({
        id: parseInt(page.properties.ID?.unique_id?.number || "0"),
        notionId: page.id,
        title: page.properties.Title?.title?.[0]?.plain_text || "",
        content: page.properties.Content?.rich_text?.[0]?.plain_text || "",
        circleId: circleId || 1,
        isActive: page.properties.Active?.checkbox || true,
        createdAt: new Date(page.created_time),
        updatedAt: new Date(page.last_edited_time),
    }));
}