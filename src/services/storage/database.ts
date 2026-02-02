// src/services/storage/database.ts
import Dexie, { Table } from "dexie";

/**
 * Conversation entity stored in IndexedDB
 */
export interface Conversation {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messageCount: number;
}

/**
 * Message entity stored in IndexedDB
 */
export interface Message {
  id: string;
  conversationId: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
  tokens?: number;
}

/**
 * Project instruction entity stored in IndexedDB
 */
export interface ProjectInstruction {
  id: string;
  name: string;
  instructions: string;
  createdAt: number;
  updatedAt: number;
  isActive: boolean;
}

/**
 * Configuration entity stored in IndexedDB
 */
export interface AppConfig {
  key: string;
  value: string;
  updatedAt: number;
}

/**
 * Main database class extending Dexie
 * Manages all IndexedDB operations for the chat application
 */
export class ChatDatabase extends Dexie {
  // Typed tables
  conversations!: Table<Conversation, string>;
  messages!: Table<Message, string>;
  projectInstructions!: Table<ProjectInstruction, string>;
  config!: Table<AppConfig, string>;

  constructor() {
    super("ClaudeChatDB");

    // Define schema version 1
    this.version(1).stores({
      conversations: "id, createdAt, updatedAt",
      messages: "id, conversationId, timestamp, [conversationId+timestamp]",
      projectInstructions: "id, isActive",
      config: "key",
    });
  }
}

/**
 * Singleton database instance
 * Use this throughout the application
 */
export const db = new ChatDatabase();

/**
 * Initialize the database and perform any setup
 * Call this once when the app starts
 */
export async function initializeDatabase(): Promise<void> {
  try {
    // Open the database
    await db.open();
    console.log("Database initialized successfully");
  } catch (error) {
    console.error("Failed to initialize database:", error);
    throw error;
  }
}

/**
 * Clear all data from the database (useful for development/testing)
 */
export async function clearDatabase(): Promise<void> {
  try {
    await db.conversations.clear();
    await db.messages.clear();
    await db.projectInstructions.clear();
    await db.config.clear();
    console.log("Database cleared successfully");
  } catch (error) {
    console.error("Failed to clear database:", error);
    throw error;
  }
}

/**
 * Export all database data for backup
 */
export async function exportDatabase(): Promise<{
  conversations: Conversation[];
  messages: Message[];
  projectInstructions: ProjectInstruction[];
  config: AppConfig[];
}> {
  return {
    conversations: await db.conversations.toArray(),
    messages: await db.messages.toArray(),
    projectInstructions: await db.projectInstructions.toArray(),
    config: await db.config.toArray(),
  };
}

/**
 * Import database data from backup
 */
export async function importDatabase(data: {
  conversations?: Conversation[];
  messages?: Message[];
  projectInstructions?: ProjectInstruction[];
  config?: AppConfig[];
}): Promise<void> {
  await db.transaction("rw", [db.conversations, db.messages, db.projectInstructions, db.config], async () => {
    if (data.conversations) {
      await db.conversations.bulkPut(data.conversations);
    }
    if (data.messages) {
      await db.messages.bulkPut(data.messages);
    }
    if (data.projectInstructions) {
      await db.projectInstructions.bulkPut(data.projectInstructions);
    }
    if (data.config) {
      await db.config.bulkPut(data.config);
    }
  });
}