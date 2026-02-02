# Database Layer Documentation

## Overview

The application uses **IndexedDB** via **Dexie.js** as the primary data storage mechanism. All conversations, messages, project instructions, and app configuration are stored locally in the browser.

## Schema

### Tables

#### `conversations`
Stores conversation metadata.

| Field | Type | Description |
|-------|------|-------------|
| `id` | string (PK) | Unique conversation identifier (UUID) |
| `title` | string | Conversation title (auto-generated from first message) |
| `createdAt` | number | Unix timestamp when created |
| `updatedAt` | number | Unix timestamp when last updated |
| `messageCount` | number | Number of messages in conversation |

**Indexes:** `id`, `createdAt`, `updatedAt`

#### `messages`
Stores individual messages within conversations.

| Field | Type | Description |
|-------|------|-------------|
| `id` | string (PK) | Unique message identifier (UUID) |
| `conversationId` | string (FK) | Reference to parent conversation |
| `role` | "user" \| "assistant" | Who sent the message |
| `content` | string | Message text content |
| `timestamp` | number | Unix timestamp when created |
| `tokens` | number (optional) | Estimated or actual token count |

**Indexes:** `id`, `conversationId`, `timestamp`, `[conversationId+timestamp]` (compound)

#### `projectInstructions`
Stores system prompts/instructions for the AI.

| Field | Type | Description |
|-------|------|-------------|
| `id` | string (PK) | Unique instruction identifier (UUID) |
| `name` | string | Display name for the instruction |
| `instructions` | string | The actual instruction content |
| `createdAt` | number | Unix timestamp when created |
| `updatedAt` | number | Unix timestamp when last updated |
| `isActive` | boolean | Whether this instruction is currently active |

**Indexes:** `id`, `isActive`

#### `config`
Stores application configuration key-value pairs.

| Field | Type | Description |
|-------|------|-------------|
| `key` | string (PK) | Configuration key |
| `value` | string | Configuration value |
| `updatedAt` | number | Unix timestamp when last updated |

**Indexes:** `key`

**Predefined Keys:**
- `apiKey` - Claude API key
- `apiEndpoint` - API endpoint URL
- `model` - Claude model name
- `maxTokens` - Maximum tokens for responses
- `temperature` - Temperature setting (0-1)

## Services

### `conversationService`

Manages conversation CRUD operations.

```typescript
// Create a new conversation
const conversation = await conversationService.create("My Conversation");

// Get all conversations (sorted by most recent)
const conversations = await conversationService.getAll();

// Get a specific conversation
const conversation = await conversationService.getById(id);

// Update conversation title
await conversationService.updateTitle(id, "New Title");

// Delete conversation (and all its messages)
await conversationService.delete(id);

// Search conversations
const results = await conversationService.search("query");

// Get conversation count
const count = await conversationService.count();
```

### `messageService`

Manages message operations within conversations.

```typescript
// Add a message
const message = await messageService.add(
  conversationId,
  "user",
  "Hello, Claude!"
);

// Get all messages in a conversation
const messages = await messageService.getByConversation(conversationId);

// Get last N messages
const recentMessages = await messageService.getLastN(conversationId, 10);

// Get messages within token limit (for API context)
const contextMessages = await messageService.getWithinTokenLimit(
  conversationId,
  4000
);

// Delete all messages in a conversation
await messageService.deleteByConversation(conversationId);

// Get total token count
const totalTokens = await messageService.getTotalTokens(conversationId);

// Search messages
const results = await messageService.search("query", conversationId);
```

### `instructionService`

Manages project instructions (system prompts).

```typescript
// Create an instruction
const instruction = await instructionService.create(
  "Chrome Extension Helper",
  "You are an expert...",
  true // isActive
);

// Get all instructions
const instructions = await instructionService.getAll();

// Get active instruction
const activeInstruction = await instructionService.getActiveInstruction();

// Set an instruction as active (deactivates others)
await instructionService.setActive(id);

// Toggle active state
await instructionService.toggleActive(id);

// Delete instruction
await instructionService.delete(id);
```

### `configService`

Manages application configuration.

```typescript
// Generic methods
await configService.set("key", "value");
const value = await configService.get("key");
const valueWithDefault = await configService.getWithDefault("key", "default");

// Specific methods (type-safe)
await configService.setApiKey("sk-ant-...");
const apiKey = await configService.getApiKey();

await configService.setModel("claude-sonnet-4-20250514");
const model = await configService.getModel();

await configService.setMaxTokens(4096);
const maxTokens = await configService.getMaxTokens();

await configService.setTemperature(1.0);
const temperature = await configService.getTemperature();

// Check if API key is configured
const hasKey = await configService.hasApiKey();

// Initialize defaults
await configService.initializeDefaults();
```

## Key Features

### Automatic Title Generation
When the first user message is added to a conversation, the title is automatically generated from the message content (truncated to 50 characters).

### Transactional Updates
When adding a message, the conversation's `messageCount` and `updatedAt` are updated atomically using Dexie transactions.

### Token Management
Messages can have token counts for efficient context management. The `getWithinTokenLimit` method helps retrieve recent messages that fit within API token limits.

### Cascading Deletes
When a conversation is deleted, all its messages are automatically deleted in a transaction.

## Testing & Debugging

In **development mode**, test utilities are available in the browser console:

```javascript
// Create sample data
await window.dbTest.createSampleData();

// View database statistics
await window.dbTest.printStats();

// Export database to JSON
await window.dbTest.exportToJSON();

// Test specific operations
await window.dbTest.testConversations();
await window.dbTest.testMessages();

// Clear all data (with confirmation)
await window.dbTest.clearAllData();
```

## Data Persistence

- **Location**: IndexedDB is stored in the browser's origin-specific database
- **Persistence**: Data persists across sessions until explicitly cleared
- **Limits**: Browsers typically allow 50-100MB+ per origin
- **Privacy**: Data never leaves the user's browser (except API calls)

## Export/Import

```typescript
import { exportDatabase, importDatabase } from "@/services/storage";

// Export all data
const data = await exportDatabase();
const json = JSON.stringify(data);

// Import data
const data = JSON.parse(json);
await importDatabase(data);
```

## Best Practices

1. **Always use services** - Don't access `db` directly from components
2. **Handle errors** - All service methods can throw errors
3. **Use transactions** - When updating multiple tables, use Dexie transactions
4. **Estimate tokens** - Store token counts for efficient context management
5. **Clean up** - Delete old conversations to free up space

## Example: Complete Flow

```typescript
// 1. Create a conversation
const conversation = await conversationService.create();

// 2. Add user message
await messageService.add(
  conversation.id,
  "user",
  "How do I build a Chrome extension?"
);

// 3. Get context for API call
const contextMessages = await messageService.getWithinTokenLimit(
  conversation.id,
  4000
);

// 4. Get active project instruction
const instruction = await instructionService.getActiveInstruction();

// 5. Make API call (covered in next section)
// ...

// 6. Add assistant response
await messageService.add(
  conversation.id,
  "assistant",
  responseText,
  responseTokens
);
```

## Migration Strategy

The current schema is version 1. Future schema changes can be handled with Dexie migrations:

```typescript
this.version(2).stores({
  // Updated schema
}).upgrade(tx => {
  // Migration logic
});
```

## Performance Considerations

- **Indexes**: Properly indexed for common queries (by conversation, by timestamp)
- **Compound Index**: `[conversationId+timestamp]` optimizes chronological message retrieval
- **Batch Operations**: Use `bulkPut`, `bulkDelete` for multiple operations
- **Lazy Loading**: Only load messages when conversation is opened
- **Token Limits**: Pre-filter messages by token count to avoid loading unnecessary data