import { notion, findDatabaseByTitle, createDatabaseIfNotExists } from "./notion";

async function completeSetup() {
    console.log("Completing HolaFlow Notion setup...");

    // Get existing databases
    const organizationsDb = await findDatabaseByTitle("Organizations");
    const circlesDb = await findDatabaseByTitle("Circles");
    const rolesDb = await findDatabaseByTitle("Roles");

    // Create missing databases
    if (!await findDatabaseByTitle("Tensions")) {
        await createDatabaseIfNotExists("Tensions", {
            Title: { title: {} },
            ID: { unique_id: {} },
            Description: { rich_text: {} },
            Priority: {
                select: {
                    options: [
                        { name: "High", color: "red" },
                        { name: "Medium", color: "yellow" },
                        { name: "Low", color: "green" }
                    ]
                }
            },
            Status: {
                select: {
                    options: [
                        { name: "Open", color: "red" },
                        { name: "In Process", color: "yellow" },
                        { name: "Resolved", color: "green" },
                        { name: "Closed", color: "gray" }
                    ]
                }
            },
            Circle: {
                relation: {
                    database_id: circlesDb?.id,
                    single_property: {}
                }
            },
            RaisedBy: { people: {} },
            ResolvedAt: { date: {} }
        });
        console.log("✓ Created Tensions database");
    }

    if (!await findDatabaseByTitle("Meetings")) {
        await createDatabaseIfNotExists("Meetings", {
            Title: { title: {} },
            ID: { unique_id: {} },
            Circle: {
                relation: {
                    database_id: circlesDb?.id,
                    single_property: {}
                }
            },
            ScheduledAt: { date: {} },
            StartedAt: { date: {} },
            EndedAt: { date: {} },
            Status: {
                select: {
                    options: [
                        { name: "Scheduled", color: "blue" },
                        { name: "In Progress", color: "yellow" },
                        { name: "Completed", color: "green" },
                        { name: "Cancelled", color: "red" }
                    ]
                }
            },
            Type: {
                select: {
                    options: [
                        { name: "Governance", color: "purple" },
                        { name: "Tactical", color: "blue" },
                        { name: "Special Topic", color: "orange" }
                    ]
                }
            },
            Notes: { rich_text: {} }
        });
        console.log("✓ Created Meetings database");
    }

    if (!await findDatabaseByTitle("Policies")) {
        await createDatabaseIfNotExists("Policies", {
            Title: { title: {} },
            ID: { unique_id: {} },
            Content: { rich_text: {} },
            Circle: {
                relation: {
                    database_id: circlesDb?.id,
                    single_property: {}
                }
            },
            Active: { checkbox: {} }
        });
        console.log("✓ Created Policies database");
    }

    // Add ParentCircle relation to Circles if missing
    if (circlesDb) {
        try {
            await notion.databases.update({
                database_id: circlesDb.id,
                properties: {
                    ParentCircle: {
                        relation: {
                            database_id: circlesDb.id,
                            single_property: {}
                        }
                    }
                }
            });
            console.log("✓ Added ParentCircle relation to Circles");
        } catch (error) {
            console.log("ParentCircle relation may already exist");
        }
    }

    console.log("Database setup complete!");
}

completeSetup().catch(console.error);