import { notion, NOTION_PAGE_ID } from "./notion";

async function createDatabases() {
    console.log("Creating HolaFlow databases...");

    try {
        // Create Tensions database
        await notion.databases.create({
            parent: { type: "page_id", page_id: NOTION_PAGE_ID },
            title: [{ type: "text", text: { content: "Tensions" } }],
            properties: {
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
                RaisedBy: { people: {} },
                ResolvedAt: { date: {} }
            }
        });
        console.log("✓ Created Tensions database");

        // Create Meetings database
        await notion.databases.create({
            parent: { type: "page_id", page_id: NOTION_PAGE_ID },
            title: [{ type: "text", text: { content: "Meetings" } }],
            properties: {
                Title: { title: {} },
                ID: { unique_id: {} },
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
            }
        });
        console.log("✓ Created Meetings database");

        // Create Policies database
        await notion.databases.create({
            parent: { type: "page_id", page_id: NOTION_PAGE_ID },
            title: [{ type: "text", text: { content: "Policies" } }],
            properties: {
                Title: { title: {} },
                ID: { unique_id: {} },
                Content: { rich_text: {} },
                Active: { checkbox: {} }
            }
        });
        console.log("✓ Created Policies database");

        console.log("All databases created successfully!");

    } catch (error) {
        if (error.message?.includes("already exists")) {
            console.log("Some databases already exist, continuing...");
        } else {
            console.error("Error creating databases:", error);
        }
    }
}

createDatabases();