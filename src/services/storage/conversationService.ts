// src/services/storage/conversationService.ts
import { db, type Conversation } from "./database";
import { generateId } from "../../utils/idGenerator";

/**
 * Service for managing conversations in IndexedDB
 */
export const conversationService = {
  /**
   * Create a new conversation
   * @param title - Optional title for the conversation
   * @returns The created conversation
   */
  async create(title?: string): Promise<Conversation> {
    const conversation: Conversation = {
      id: generateId(),
      title: title || "New Chat",
      createdAt: Date.now(),
      updatedAt: Date.now(),
      messageCount: 0,
    };

    await db.conversations.add(conversation);
    return conversation;
  },

  /**
   * Get all conversations, sorted by most recent first
   * @returns Array of conversations
   */
  async getAll(): Promise<Conversation[]> {
    return db.conversations.orderBy("updatedAt").reverse().toArray();
  },

  /**
   * Get a single conversation by ID
   * @param id - Conversation ID
   * @returns The conversation or undefined if not found
   */
  async getById(id: string): Promise<Conversation | undefined> {
    return db.conversations.get(id);
  },

  /**
   * Update a conversation
   * @param id - Conversation ID
   * @param updates - Partial conversation data to update
   */
  async update(id: string, updates: Partial<Omit<Conversation, "id">>): Promise<void> {
    await db.conversations.update(id, {
      ...updates,
      updatedAt: Date.now(),
    });
  },

  /**
   * Update conversation title
   * @param id - Conversation ID
   * @param title - New title
   */
  async updateTitle(id: string, title: string): Promise<void> {
    await this.update(id, { title });
  },

  /**
   * Delete a conversation and all its messages
   * @param id - Conversation ID
   */
  async delete(id: string): Promise<void> {
    await db.transaction("rw", db.conversations, db.messages, async () => {
      // Delete all messages in this conversation
      await db.messages.where("conversationId").equals(id).delete();
      // Delete the conversation
      await db.conversations.delete(id);
    });
  },

  /**
   * Delete multiple conversations and their messages
   * @param ids - Array of conversation IDs
   */
  async deleteMultiple(ids: string[]): Promise<void> {
    await db.transaction("rw", db.conversations, db.messages, async () => {
      for (const id of ids) {
        await db.messages.where("conversationId").equals(id).delete();
        await db.conversations.delete(id);
      }
    });
  },

  /**
   * Increment the message count for a conversation
   * @param id - Conversation ID
   */
  async incrementMessageCount(id: string): Promise<void> {
    const conversation = await db.conversations.get(id);
    if (conversation) {
      await db.conversations.update(id, {
        messageCount: conversation.messageCount + 1,
        updatedAt: Date.now(),
      });
    }
  },

  /**
   * Search conversations by title
   * @param query - Search query
   * @returns Array of matching conversations
   */
  async search(query: string): Promise<Conversation[]> {
    const lowerQuery = query.toLowerCase();
    return db.conversations
      .filter((conv) => conv.title.toLowerCase().includes(lowerQuery))
      .toArray();
  },

  /**
   * Get conversations created after a certain date
   * @param timestamp - Unix timestamp in milliseconds
   * @returns Array of conversations
   */
  async getCreatedAfter(timestamp: number): Promise<Conversation[]> {
    return db.conversations.where("createdAt").above(timestamp).toArray();
  },

  /**
   * Get the most recent conversation
   * @returns The most recent conversation or undefined
   */
  async getMostRecent(): Promise<Conversation | undefined> {
    const conversations = await db.conversations.orderBy("updatedAt").reverse().limit(1).toArray();
    return conversations[0];
  },

  /**
   * Count total conversations
   * @returns Number of conversations
   */
  async count(): Promise<number> {
    return db.conversations.count();
  },

  /**
   * Check if a conversation exists
   * @param id - Conversation ID
   * @returns True if exists, false otherwise
   */
  async exists(id: string): Promise<boolean> {
    const count = await db.conversations.where("id").equals(id).count();
    return count > 0;
  },
};