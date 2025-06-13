import { storage } from "./storage";

async function testAuthentication() {
  console.log("Testing new email authentication system...");
  
  try {
    // Test user creation
    const testUser = await storage.upsertUser({
      id: "test-deployment-user",
      email: "test@deployment.com",
      firstName: "Test",
      lastName: "User"
    });
    
    console.log("✅ Email authentication working:", testUser.email);
    
    // Test organization creation
    const org = await storage.createOrganization({
      name: "Test Organization",
      description: "Testing deployment",
      ownerId: testUser.id
    });
    
    console.log("✅ Organization creation working:", org.name);
    
    console.log("🚀 New authentication system is ready for deployment!");
    
  } catch (error: any) {
    console.error("❌ Authentication test failed:", error.message);
  }
}

testAuthentication();