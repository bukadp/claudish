// src/services/storage/testUtils.ts

/**
 * Utility functions for testing and demonstrating database functionality
 * These can be called from the browser console or used in development
 */

import { conversationService } from "./conversationService";
import { messageService } from "./messageService";
import { instructionService } from "./instructionService";
import { configService } from "./configService";
import { exportDatabase, clearDatabase } from "./database";

/**
 * Create sample data for testing
 */
export async function createSampleData(): Promise<void> {
  console.log("Creating sample data...");

  // Create a project instruction
  const instruction = await instructionService.create(
    "Chrome Extension Helper",
    "You are an expert Chrome extension developer. Help users create modern Manifest V3 extensions with TypeScript. Provide complete, working code examples.",
    true,
  );
  console.log("✓ Created project instruction:", instruction.name);

  // Create first conversation
  const conv1 = await conversationService.create(
    "How to create a popup extension",
  );
  console.log("✓ Created conversation:", conv1.title);

  await messageService.add(
    conv1.id,
    "user",
    "How do I create a Chrome extension with a popup?",
  );
  console.log("  ✓ Added user message");

  await messageService.add(
    conv1.id,
    "assistant",
    "To create a Chrome extension with a popup, you'll need:\n\n1. A manifest.json file\n2. A popup.html file\n3. Optional: popup.js and popup.css\n\nHere's a basic example...",
  );
  console.log("  ✓ Added assistant message");

  await messageService.add(
    conv1.id,
    "user",
    "Can you show me a complete manifest.json example?",
  );
  console.log("  ✓ Added another user message");

  // Create second conversation
  const conv2 = await conversationService.create("Content script injection");
  console.log("✓ Created conversation:", conv2.title);

  await messageService.add(
    conv2.id,
    "user",
    "How do I inject a content script into web pages?",
  );
  console.log("  ✓ Added user message");

  await messageService.add(
    conv2.id,
    "assistant",
    "Content scripts are injected using the manifest.json configuration. Here's how...",
  );
  console.log("  ✓ Added assistant message");

  // Set some config
  await configService.setApiKey("sk-ant-test-key-placeholder");
  await configService.setModel("claude-sonnet-4-20250514");
  await configService.setMaxTokens(4096);
  console.log("✓ Set configuration values");

  console.log("✅ Sample data created successfully!");
}

/**
 * Print database statistics
 */
export async function printDatabaseStats(): Promise<void> {
  const conversationCount = await conversationService.count();
  const conversations = await conversationService.getAll();

  console.log("\n📊 Database Statistics:");
  console.log(`Total conversations: ${conversationCount}`);

  for (const conv of conversations) {
    const messageCount = await messageService.count(conv.id);
    const totalTokens = await messageService.getTotalTokens(conv.id);
    console.log(`\n  Conversation: "${conv.title}"`);
    console.log(`    Messages: ${messageCount}`);
    console.log(`    Tokens: ${totalTokens}`);
    console.log(`    Updated: ${new Date(conv.updatedAt).toLocaleString()}`);
  }

  const instructionCount = await instructionService.count();
  const hasActiveInstruction = await instructionService.hasActive();
  console.log(`\nProject instructions: ${instructionCount}`);
  console.log(`Active instruction: ${hasActiveInstruction ? "Yes" : "No"}`);

  const hasApiKey = await configService.hasApiKey();
  const model = await configService.getModel();
  console.log(`\nAPI Key configured: ${hasApiKey ? "Yes" : "No"}`);
  console.log(`Model: ${model}`);
}

/**
 * Export database to JSON
 */
export async function exportToJSON(): Promise<string> {
  const data = await exportDatabase();
  const json = JSON.stringify(data, null, 2);
  console.log("Database exported to JSON:");
  console.log(json);
  return json;
}

/**
 * Clear all data (use with caution!)
 */
export async function clearAllData(): Promise<void> {
  const confirmed = confirm(
    "Are you sure you want to clear ALL data? This cannot be undone.",
  );
  if (confirmed) {
    await clearDatabase();
    console.log("✅ All data cleared");
  } else {
    console.log("❌ Clear cancelled");
  }
}

/**
 * Test conversation operations
 */
export async function testConversationOperations(): Promise<void> {
  console.log("\n🧪 Testing conversation operations...");

  const conv = await conversationService.create("Test Conversation");
  console.log("✓ Created:", conv.id);

  await conversationService.updateTitle(conv.id, "Updated Title");
  console.log("✓ Updated title");

  const retrieved = await conversationService.getById(conv.id);
  console.log("✓ Retrieved:", retrieved?.title);

  const exists = await conversationService.exists(conv.id);
  console.log("✓ Exists check:", exists);

  await conversationService.delete(conv.id);
  console.log("✓ Deleted");

  const existsAfterDelete = await conversationService.exists(conv.id);
  console.log("✓ Exists after delete:", existsAfterDelete);
}

/**
 * Test message operations
 */
export async function testMessageOperations(): Promise<void> {
  console.log("\n🧪 Testing message operations...");

  const conv = await conversationService.create();
  console.log("✓ Created conversation");

  const msg1 = await messageService.add(conv.id, "user", "First message");
  console.log("msg1", msg1);
  console.log("✓ Added message 1");

  const msg2 = await messageService.add(conv.id, "assistant", "Second message");
  console.log("msg2", msg2);
  console.log("✓ Added message 2");

  const messages = await messageService.getByConversation(conv.id);
  console.log("✓ Retrieved messages:", messages.length);

  const lastTwo = await messageService.getLastN(conv.id, 2);
  console.log("✓ Last 2 messages:", lastTwo.length);

  const withinLimit = await messageService.getWithinTokenLimit(conv.id, 100);
  console.log("✓ Messages within token limit:", withinLimit.length);

  await conversationService.delete(conv.id);
  console.log("✓ Cleanup complete");
}

/**
 * Make test functions available globally in development
 */
if (import.meta.env.DEV) {
  window.dbTest = {
    createSampleData,
    printStats: printDatabaseStats,
    exportToJSON,
    clearAllData,
    testConversations: testConversationOperations,
    testMessages: testMessageOperations,
  };

  console.log("🔧 Database test utilities loaded. Available as window.dbTest");
  console.log("  - window.dbTest.createSampleData()");
  console.log("  - window.dbTest.printStats()");
  console.log("  - window.dbTest.exportToJSON()");
  console.log("  - window.dbTest.clearAllData()");
  console.log("  - window.dbTest.testConversations()");
  console.log("  - window.dbTest.testMessages()");
}

// In dev mode, open the console and use:
// await window.dbTest.createSampleData();  // Create test data
// await window.dbTest.printStats();        // View database stats
// await window.dbTest.exportToJSON();      // Export all data
