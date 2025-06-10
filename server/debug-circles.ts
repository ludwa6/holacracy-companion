import { notion, findDatabaseByTitle } from "./notion";

async function debugCircles() {
    console.log("Debugging Circles data...");
    
    const db = await findDatabaseByTitle("Circles");
    if (!db) {
        console.log("❌ Circles database not found");
        return;
    }
    
    console.log("✓ Found Circles database:", db.id);
    
    const response = await notion.databases.query({ database_id: db.id });
    console.log("Found", response.results.length, "circles in database");
    
    response.results.forEach((page: any, index) => {
        console.log(`\nCircle ${index + 1}:`);
        console.log("- ID:", page.id);
        console.log("- Name:", page.properties.Name?.title?.[0]?.plain_text || "No name");
        console.log("- Purpose:", page.properties.Purpose?.rich_text?.[0]?.plain_text || "No purpose");
        console.log("- Domain:", page.properties.Domain?.rich_text?.[0]?.plain_text || "No domain");
        console.log("- Active:", page.properties.Active?.checkbox);
        console.log("- Created:", page.created_time);
    });
}

debugCircles().catch(console.error);