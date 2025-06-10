import { notion, NOTION_PAGE_ID } from "./notion";

async function testConnection() {
    try {
        console.log('Testing Notion connection...');
        console.log('Page ID:', NOTION_PAGE_ID);
        
        const page = await notion.pages.retrieve({ page_id: NOTION_PAGE_ID });
        console.log('✓ Successfully connected to Notion page');
        
        // List existing databases
        const blocks = await notion.blocks.children.list({
            block_id: NOTION_PAGE_ID,
        });
        
        console.log('Found', blocks.results.length, 'blocks on the page');
        
        for (const block of blocks.results) {
            if ('type' in block && block.type === "child_database") {
                const db = await notion.databases.retrieve({
                    database_id: block.id,
                });
                const dbData = db as any;
                console.log('- Database:', dbData.title?.[0]?.plain_text || 'Untitled');
            }
        }
        
    } catch (error) {
        console.error('Connection failed:', error);
    }
}

testConnection();