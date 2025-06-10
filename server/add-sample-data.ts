import { notion, findDatabaseByTitle } from "./notion";

async function addSampleData() {
    console.log("Adding sample data to Notion databases...");

    try {
        // Get databases
        const organizationsDb = await findDatabaseByTitle("Organizations");
        const circlesDb = await findDatabaseByTitle("Circles");
        const rolesDb = await findDatabaseByTitle("Roles");
        const tensionsDb = await findDatabaseByTitle("Tensions");
        const meetingsDb = await findDatabaseByTitle("Meetings");
        const policiesDb = await findDatabaseByTitle("Policies");

        if (!organizationsDb || !circlesDb || !rolesDb || !tensionsDb || !meetingsDb || !policiesDb) {
            throw new Error("Some databases are missing");
        }

        // Create sample organization
        const orgPage = await notion.pages.create({
            parent: { database_id: organizationsDb.id },
            properties: {
                Name: { title: [{ text: { content: "Sample Organization" } }] },
                Description: { rich_text: [{ text: { content: "A sample organization for HolaFlow demonstration" } }] },
                Active: { checkbox: true }
            }
        });
        console.log("✓ Created sample organization");

        // Create General Company Circle
        const rootCirclePage = await notion.pages.create({
            parent: { database_id: circlesDb.id },
            properties: {
                Name: { title: [{ text: { content: "General Company Circle" } }] },
                Purpose: { rich_text: [{ text: { content: "To realize the organization's purpose and enact its strategy" } }] },
                Domain: { rich_text: [{ text: { content: "Overall organization strategy, structure, and policies" } }] },
                Organization: { relation: [{ id: orgPage.id }] },
                Active: { checkbox: true }
            }
        });
        console.log("✓ Created General Company Circle");

        // Create sub-circles
        const marketingCircle = await notion.pages.create({
            parent: { database_id: circlesDb.id },
            properties: {
                Name: { title: [{ text: { content: "Marketing Circle" } }] },
                Purpose: { rich_text: [{ text: { content: "To attract and engage potential customers" } }] },
                Domain: { rich_text: [{ text: { content: "Brand messaging, customer acquisition, market research" } }] },
                Organization: { relation: [{ id: orgPage.id }] },
                ParentCircle: { relation: [{ id: rootCirclePage.id }] },
                Active: { checkbox: true }
            }
        });

        const productCircle = await notion.pages.create({
            parent: { database_id: circlesDb.id },
            properties: {
                Name: { title: [{ text: { content: "Product Circle" } }] },
                Purpose: { rich_text: [{ text: { content: "To develop and maintain high-quality products" } }] },
                Domain: { rich_text: [{ text: { content: "Product development, quality assurance, technical architecture" } }] },
                Organization: { relation: [{ id: orgPage.id }] },
                ParentCircle: { relation: [{ id: rootCirclePage.id }] },
                Active: { checkbox: true }
            }
        });
        console.log("✓ Created sub-circles");

        // Create roles
        await notion.pages.create({
            parent: { database_id: rolesDb.id },
            properties: {
                Name: { title: [{ text: { content: "Lead Link" } }] },
                Purpose: { rich_text: [{ text: { content: "To hold the Circle's Purpose" } }] },
                Domain: { rich_text: [{ text: { content: "Role assignments within the Circle" } }] },
                Circle: { relation: [{ id: rootCirclePage.id }] },
                CoreRole: { checkbox: true },
                Active: { checkbox: true }
            }
        });

        await notion.pages.create({
            parent: { database_id: rolesDb.id },
            properties: {
                Name: { title: [{ text: { content: "Marketing Manager" } }] },
                Purpose: { rich_text: [{ text: { content: "To drive customer acquisition and brand awareness" } }] },
                Domain: { rich_text: [{ text: { content: "Marketing campaigns, brand guidelines" } }] },
                Circle: { relation: [{ id: marketingCircle.id }] },
                CoreRole: { checkbox: false },
                Active: { checkbox: true }
            }
        });
        console.log("✓ Created roles");

        // Create tensions
        await notion.pages.create({
            parent: { database_id: tensionsDb.id },
            properties: {
                Title: { title: [{ text: { content: "Need clearer product roadmap communication" } }] },
                Description: { rich_text: [{ text: { content: "Marketing team needs visibility into product roadmap" } }] },
                Priority: { select: { name: "High" } },
                Status: { select: { name: "Open" } },
                Circle: { relation: [{ id: marketingCircle.id }] }
            }
        });

        await notion.pages.create({
            parent: { database_id: tensionsDb.id },
            properties: {
                Title: { title: [{ text: { content: "Unclear decision-making authority for pricing" } }] },
                Description: { rich_text: [{ text: { content: "Confusion about pricing decision authority" } }] },
                Priority: { select: { name: "Medium" } },
                Status: { select: { name: "Open" } },
                Circle: { relation: [{ id: rootCirclePage.id }] }
            }
        });
        console.log("✓ Created tensions");

        // Create meeting
        const nextWeek = new Date();
        nextWeek.setDate(nextWeek.getDate() + 7);

        await notion.pages.create({
            parent: { database_id: meetingsDb.id },
            properties: {
                Title: { title: [{ text: { content: "Marketing Circle Governance Meeting" } }] },
                Circle: { relation: [{ id: marketingCircle.id }] },
                ScheduledAt: { date: { start: nextWeek.toISOString().split('T')[0] } },
                Status: { select: { name: "Scheduled" } },
                Type: { select: { name: "Governance" } },
                Notes: { rich_text: [{ text: { content: "Quarterly governance meeting" } }] }
            }
        });
        console.log("✓ Created meeting");

        // Create policy
        await notion.pages.create({
            parent: { database_id: policiesDb.id },
            properties: {
                Title: { title: [{ text: { content: "Marketing Content Approval Process" } }] },
                Content: { rich_text: [{ text: { content: "All external marketing content must be reviewed by the Marketing Manager before publication." } }] },
                Circle: { relation: [{ id: marketingCircle.id }] },
                Active: { checkbox: true }
            }
        });
        console.log("✓ Created policy");

        console.log("Sample data creation complete!");

    } catch (error) {
        console.error("Error creating sample data:", error);
    }
}

addSampleData();