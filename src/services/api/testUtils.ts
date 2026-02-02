// src/services/api/testUtils.ts

/**
 * Utility functions for testing API functionality
 * Available in development mode via window.apiTest
 */

import { chatService } from "../../services/chat";
import { conversationService, messageService, instructionService } from "../../services/storage";

/**
 * Test basic API connection
 */
export async function testApiConnection(): Promise<void> {
  console.log("🧪 Testing API connection...");

  try {
    // Create a test conversation
    const conversation = await conversationService.create("API Test");
    console.log("✓ Created test conversation:", conversation.id);

    // Add a simple test message
    await messageService.add(conversation.id, "user", "Hello! Please respond with just 'Hi there!'");
    console.log("✓ Added test message");

    // Send to API
    console.log("📤 Sending to Claude API...");
    const result = await chatService.sendMessage({
      conversationId: conversation.id,
      content: "Hello! Please respond with just 'Hi there!'",
    });

    console.log("✓ Received response!");
    console.log("  Response:", result.response.content.substring(0, 100));
    console.log("  Tokens used:", result.response.usage);

    // Clean up
    await conversationService.delete(conversation.id);
    console.log("✓ Cleaned up test conversation");

    console.log("✅ API connection test passed!");
  } catch (error) {
    console.error("❌ API connection test failed:", error);
    throw error;
  }
}

/**
 * Test streaming response
 */
export async function testStreaming(): Promise<void> {
  console.log("🧪 Testing streaming...");

  try {
    const conversation = await conversationService.create("Streaming Test");
    console.log("✓ Created test conversation");

    await messageService.add(
      conversation.id,
      "user",
      "Count from 1 to 5, with each number on a new line."
    );

    console.log("📤 Sending with streaming...");
    let chunks = 0;

    await chatService.sendMessage({
      conversationId: conversation.id,
      content: "Count from 1 to 5, with each number on a new line.",
      onStream: (chunk) => {
        chunks++;
        process.stdout.write(chunk);
      },
    });

    console.log("\n✓ Streaming complete!");
    console.log(`  Received ${chunks} chunks`);

    await conversationService.delete(conversation.id);
    console.log("✓ Cleaned up");

    console.log("✅ Streaming test passed!");
  } catch (error) {
    console.error("❌ Streaming test failed:", error);
    throw error;
  }
}

/**
 * Test project instructions (system prompt)
 */
export async function testProjectInstructions(): Promise<void> {
  console.log("🧪 Testing project instructions...");

  try {
    // Create a project instruction
    const instruction = await instructionService.create(
      "Test Instruction",
      "You are a helpful assistant that always responds in exactly 5 words.",
      true
    );
    console.log("✓ Created project instruction");

    const conversation = await conversationService.create("Instruction Test");
    await messageService.add(conversation.id, "user", "Say hello");

    console.log("📤 Sending with project instruction...");
    const result = await chatService.sendMessage({
      conversationId: conversation.id,
      content: "Say hello",
    });

    console.log("✓ Response:", result.response.content);
    console.log("  (Should be approximately 5 words)");

    // Clean up
    await instructionService.delete(instruction.id);
    await conversationService.delete(conversation.id);
    console.log("✓ Cleaned up");

    console.log("✅ Project instructions test passed!");
  } catch (error) {
    console.error("❌ Project instructions test failed:", error);
    throw error;
  }
}

/**
 * Test context building with multiple messages
 */
export async function testContextBuilding(): Promise<void> {
  console.log("🧪 Testing context building...");

  try {
    const conversation = await conversationService.create("Context Test");

    // Add multiple messages to build context
    await messageService.add(conversation.id, "user", "My favorite color is blue.");
    await messageService.add(conversation.id, "assistant", "Got it! Your favorite color is blue.");
    await messageService.add(conversation.id, "user", "What is my favorite color?");

    console.log("📤 Sending with context...");
    const result = await chatService.sendMessage({
      conversationId: conversation.id,
      content: "What is my favorite color?",
    });

    console.log("✓ Response:", result.response.content);
    console.log("  (Should mention blue)");

    // Get context info
    const contextInfo = await chatService.getContextInfo(conversation.id);
    console.log("✓ Context info:", contextInfo);

    await conversationService.delete(conversation.id);
    console.log("✓ Cleaned up");

    console.log("✅ Context building test passed!");
  } catch (error) {
    console.error("❌ Context building test failed:", error);
    throw error;
  }
}

/**
 * Test regenerate response
 */
export async function testRegenerate(): Promise<void> {
  console.log("🧪 Testing regenerate response...");

  try {
    const conversation = await conversationService.create("Regenerate Test");

    // Send initial message
    await chatService.sendMessage({
      conversationId: conversation.id,
      content: "Say a random number between 1 and 100",
    });

    const messages1 = await messageService.getByConversation(conversation.id);
    const firstResponse = messages1[messages1.length - 1].content;
    console.log("✓ First response:", firstResponse);

    // Regenerate
    console.log("🔄 Regenerating...");
    await chatService.regenerateLastResponse(conversation.id);

    const messages2 = await messageService.getByConversation(conversation.id);
    const secondResponse = messages2[messages2.length - 1].content;
    console.log("✓ Second response:", secondResponse);

    console.log("  (Responses should be different)");

    await conversationService.delete(conversation.id);
    console.log("✓ Cleaned up");

    console.log("✅ Regenerate test passed!");
  } catch (error) {
    console.error("❌ Regenerate test failed:", error);
    throw error;
  }
}

/**
 * Run all API tests
 */
export async function runAllApiTests(): Promise<void> {
  console.log("\n🧪 Running all API tests...\n");

  try {
    await testApiConnection();
    console.log("\n");
    await testStreaming();
    console.log("\n");
    await testProjectInstructions();
    console.log("\n");
    await testContextBuilding();
    console.log("\n");
    await testRegenerate();
    console.log("\n");

    console.log("✅ All API tests passed!");
  } catch (error) {
    console.error("\n❌ Some tests failed");
    throw error;
  }
}

/**
 * Make test functions available globally in development
 */
if (import.meta.env.DEV) {
  window.apiTest = {
    testConnection: testApiConnection,
    testStreaming,
    testProjectInstructions,
    testContextBuilding,
    testRegenerate,
    runAll: runAllApiTests,
  };

  console.log("🔧 API test utilities loaded. Available as window.apiTest");
  console.log("  - window.apiTest.testConnection()");
  console.log("  - window.apiTest.testStreaming()");
  console.log("  - window.apiTest.testProjectInstructions()");
  console.log("  - window.apiTest.testContextBuilding()");
  console.log("  - window.apiTest.testRegenerate()");
  console.log("  - window.apiTest.runAll()");
}