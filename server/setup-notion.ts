import { notion, NOTION_PAGE_ID, createDatabaseIfNotExists, findDatabaseByTitle } from "./notion";

// Environment variables validation
if (!process.env.NOTION_INTEGRATION_SECRET) {
    throw new Error("NOTION_INTEGRATION_SECRET is not defined. Please add it to your environment variables.");
}

// Setup databases for HolaFlow application
async function setupNotionDatabases() {
    console.log("Setting up HolaFlow databases in Notion...");

    // Organizations Database
    await createDatabaseIfNotExists("Organizations", {
        Name: {
            title: {}
        },
        ID: {
            unique_id: {}
        },
        Description: {
            rich_text: {}
        },
        Active: {
            checkbox: {}
        }
    });

    // Circles Database (without self-reference initially)
    const organizationsDb = await findDatabaseByTitle("Organizations");
    await createDatabaseIfNotExists("Circles", {
        Name: {
            title: {}
        },
        ID: {
            unique_id: {}
        },
        Purpose: {
            rich_text: {}
        },
        Domain: {
            rich_text: {}
        },
        Organization: {
            relation: {
                database_id: organizationsDb?.id,
                single_property: {}
            }
        },
        LeadLink: {
            people: {}
        },
        Active: {
            checkbox: {}
        }
    });

    // Update Circles database to add ParentCircle self-reference
    const circlesDb = await findDatabaseByTitle("Circles");
    if (circlesDb) {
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
    }

    // Roles Database
    await createDatabaseIfNotExists("Roles", {
        Name: {
            title: {}
        },
        ID: {
            unique_id: {}
        },
        Purpose: {
            rich_text: {}
        },
        Domain: {
            rich_text: {}
        },
        Accountabilities: {
            multi_select: {
                options: [
                    { name: "Decision Making", color: "blue" },
                    { name: "Resource Management", color: "green" },
                    { name: "Communication", color: "orange" },
                    { name: "Quality Assurance", color: "purple" },
                    { name: "Planning", color: "red" },
                    { name: "Monitoring", color: "yellow" }
                ]
            }
        },
        Circle: {
            relation: {
                database_id: circlesDb?.id,
                single_property: {}
            }
        },
        AssignedUser: {
            people: {}
        },
        CoreRole: {
            checkbox: {}
        },
        Active: {
            checkbox: {}
        }
    });

    // Tensions Database
    await createDatabaseIfNotExists("Tensions", {
        Title: {
            title: {}
        },
        ID: {
            unique_id: {}
        },
        Description: {
            rich_text: {}
        },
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
        RaisedBy: {
            people: {}
        },
        ResolvedAt: {
            date: {}
        }
    });

    // Meetings Database
    await createDatabaseIfNotExists("Meetings", {
        Title: {
            title: {}
        },
        ID: {
            unique_id: {}
        },
        Circle: {
            relation: {
                database_id: circlesDb?.id,
                single_property: {}
            }
        },
        ScheduledAt: {
            date: {}
        },
        StartedAt: {
            date: {}
        },
        EndedAt: {
            date: {}
        },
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
        Notes: {
            rich_text: {}
        }
    });

    // Policies Database
    await createDatabaseIfNotExists("Policies", {
        Title: {
            title: {}
        },
        ID: {
            unique_id: {}
        },
        Content: {
            rich_text: {}
        },
        Circle: {
            relation: {
                database_id: circlesDb?.id,
                single_property: {}
            }
        },
        Active: {
            checkbox: {}
        }
    });

    console.log("Database setup complete!");
}

async function createSampleData() {
    console.log("Creating sample data...");

    const organizationsDb = await findDatabaseByTitle("Organizations");
    const circlesDb = await findDatabaseByTitle("Circles");
    const rolesDb = await findDatabaseByTitle("Roles");
    const tensionsDb = await findDatabaseByTitle("Tensions");
    const meetingsDb = await findDatabaseByTitle("Meetings");
    const policiesDb = await findDatabaseByTitle("Policies");

    if (!organizationsDb || !circlesDb || !rolesDb || !tensionsDb || !meetingsDb || !policiesDb) {
        throw new Error("Could not find all required databases.");
    }

    // Create sample organization
    const orgPage = await notion.pages.create({
        parent: {
            database_id: organizationsDb.id
        },
        properties: {
            Name: {
                title: [{ text: { content: "Sample Organization" } }]
            },
            Description: {
                rich_text: [{ text: { content: "A sample organization to demonstrate HolaFlow capabilities" } }]
            },
            Active: {
                checkbox: true
            }
        }
    });

    // Create General Company Circle (root circle)
    const rootCirclePage = await notion.pages.create({
        parent: {
            database_id: circlesDb.id
        },
        properties: {
            Name: {
                title: [{ text: { content: "General Company Circle" } }]
            },
            Purpose: {
                rich_text: [{ text: { content: "To realize the organization's purpose and enact its strategy" } }]
            },
            Domain: {
                rich_text: [{ text: { content: "Overall organization strategy, structure, and policies" } }]
            },
            Organization: {
                relation: [{ id: orgPage.id }]
            },
            Active: {
                checkbox: true
            }
        }
    });

    // Create sub-circles
    const marketingCircle = await notion.pages.create({
        parent: {
            database_id: circlesDb.id
        },
        properties: {
            Name: {
                title: [{ text: { content: "Marketing Circle" } }]
            },
            Purpose: {
                rich_text: [{ text: { content: "To attract and engage potential customers" } }]
            },
            Domain: {
                rich_text: [{ text: { content: "Brand messaging, customer acquisition, market research" } }]
            },
            Organization: {
                relation: [{ id: orgPage.id }]
            },
            ParentCircle: {
                relation: [{ id: rootCirclePage.id }]
            },
            Active: {
                checkbox: true
            }
        }
    });

    const productCircle = await notion.pages.create({
        parent: {
            database_id: circlesDb.id
        },
        properties: {
            Name: {
                title: [{ text: { content: "Product Circle" } }]
            },
            Purpose: {
                rich_text: [{ text: { content: "To develop and maintain high-quality products" } }]
            },
            Domain: {
                rich_text: [{ text: { content: "Product development, quality assurance, technical architecture" } }]
            },
            Organization: {
                relation: [{ id: orgPage.id }]
            },
            ParentCircle: {
                relation: [{ id: rootCirclePage.id }]
            },
            Active: {
                checkbox: true
            }
        }
    });

    // Create sample roles
    await notion.pages.create({
        parent: {
            database_id: rolesDb.id
        },
        properties: {
            Name: {
                title: [{ text: { content: "Lead Link" } }]
            },
            Purpose: {
                rich_text: [{ text: { content: "To hold the Circle's Purpose" } }]
            },
            Domain: {
                rich_text: [{ text: { content: "Role assignments within the Circle; allocating Circle resources" } }]
            },
            Accountabilities: {
                multi_select: [
                    { name: "Decision Making" },
                    { name: "Resource Management" }
                ]
            },
            Circle: {
                relation: [{ id: rootCirclePage.id }]
            },
            CoreRole: {
                checkbox: true
            },
            Active: {
                checkbox: true
            }
        }
    });

    await notion.pages.create({
        parent: {
            database_id: rolesDb.id
        },
        properties: {
            Name: {
                title: [{ text: { content: "Marketing Manager" } }]
            },
            Purpose: {
                rich_text: [{ text: { content: "To drive customer acquisition and brand awareness" } }]
            },
            Domain: {
                rich_text: [{ text: { content: "Marketing campaigns, brand guidelines, customer communications" } }]
            },
            Accountabilities: {
                multi_select: [
                    { name: "Planning" },
                    { name: "Communication" }
                ]
            },
            Circle: {
                relation: [{ id: marketingCircle.id }]
            },
            CoreRole: {
                checkbox: false
            },
            Active: {
                checkbox: true
            }
        }
    });

    // Create sample tensions
    await notion.pages.create({
        parent: {
            database_id: tensionsDb.id
        },
        properties: {
            Title: {
                title: [{ text: { content: "Need clearer product roadmap communication" } }]
            },
            Description: {
                rich_text: [{ text: { content: "The marketing team needs more visibility into the product roadmap to create accurate messaging" } }]
            },
            Priority: {
                select: { name: "High" }
            },
            Status: {
                select: { name: "Open" }
            },
            Circle: {
                relation: [{ id: marketingCircle.id }]
            }
        }
    });

    await notion.pages.create({
        parent: {
            database_id: tensionsDb.id
        },
        properties: {
            Title: {
                title: [{ text: { content: "Unclear decision-making authority for pricing" } }]
            },
            Description: {
                rich_text: [{ text: { content: "There's confusion about who has the authority to make pricing decisions" } }]
            },
            Priority: {
                select: { name: "Medium" }
            },
            Status: {
                select: { name: "Open" }
            },
            Circle: {
                relation: [{ id: rootCirclePage.id }]
            }
        }
    });

    // Create sample meeting
    await notion.pages.create({
        parent: {
            database_id: meetingsDb.id
        },
        properties: {
            Title: {
                title: [{ text: { content: "Marketing Circle Governance Meeting" } }]
            },
            Circle: {
                relation: [{ id: marketingCircle.id }]
            },
            ScheduledAt: {
                date: {
                    start: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] // Next week
                }
            },
            Status: {
                select: { name: "Scheduled" }
            },
            Type: {
                select: { name: "Governance" }
            },
            Notes: {
                rich_text: [{ text: { content: "Quarterly governance meeting to address open tensions and role clarifications" } }]
            }
        }
    });

    // Create sample policy
    await notion.pages.create({
        parent: {
            database_id: policiesDb.id
        },
        properties: {
            Title: {
                title: [{ text: { content: "Marketing Content Approval Process" } }]
            },
            Content: {
                rich_text: [{ text: { content: "All external marketing content must be reviewed by the Marketing Manager before publication. Content includes social media posts, blog articles, press releases, and advertising copy." } }]
            },
            Circle: {
                relation: [{ id: marketingCircle.id }]
            },
            Active: {
                checkbox: true
            }
        }
    });

    console.log("Sample data creation complete!");
}

// Run the setup
setupNotionDatabases().then(() => {
    return createSampleData();
}).then(() => {
    console.log("HolaFlow Notion setup complete! Your databases are ready for use.");
    process.exit(0);
}).catch(error => {
    console.error("Setup failed:", error);
    process.exit(1);
});