// src/services/storage/messageService.ts
import { db, type Message } from "./database";
import { generateId } from "../../utils/idGenerator";
import { estimateTokens } from "../../utils/tokenCounter";
import { extractFirstLine } from "../../utils/messageFormatter";

/**
 * Service for managing messages in IndexedDB
 */
export const messageService = {
  /**
   * Add a new message to a conversation
   * @param conversationId - ID of the conversation
   * @param role - Message role (user or assistant)
   * @param content - Message content
   * @param tokens - Optional token count
   * @returns The created message
   */
  async add(
    conversationId: string,
    role: "user" | "assistant",
    content: string,
    tokens?: number
  ): Promise<Message> {
    const message: Message = {
      id: generateId(),
      conversationId,
      role,
      content,
      timestamp: Date.now(),
      tokens: tokens || estimateTokens(content),
    };

    await db.transaction("rw", db.messages, db.conversations, async () => {
      // Add the message
      await db.messages.add(message);

      // Update conversation metadata
      const conversation = await db.conversations.get(conversationId);
      if (conversation) {
        const updates: Partial<typeof conversation> = {
          messageCount: conversation.messageCount + 1,
          updatedAt: Date.now(),
        };

        // Auto-generate title from first user message
        if (conversation.messageCount === 0 && role === "user") {
          updates.title = extractFirstLine(content, 50);
        }

        await db.conversations.update(conversationId, updates);
      }
    });

    return message;
  },

  /**
   * Get all messages for a conversation, ordered by timestamp
   * @param conversationId - ID of the conversation
   * @returns Array of messages
   */
  async getByConversation(conversationId: string): Promise<Message[]> {
    return db.messages
      .where("conversationId")
      .equals(conversationId)
      .sortBy("timestamp");
  },

  /**
   * Get the last N messages for a conversation
   * @param conversationId - ID of the conversation
   * @param limit - Number of messages to retrieve
   * @returns Array of messages in chronological order
   */
  async getLastN(conversationId: string, limit: number): Promise<Message[]> {
    const messages = await db.messages
      .where("conversationId")
      .equals(conversationId)
      .reverse()
      .limit(limit)
      .toArray();

    // Reverse to get chronological order
    return messages.reverse();
  },

  /**
   * Get messages within a token limit (for API context management)
   * Returns as many recent messages as possible without exceeding the limit
   * @param conversationId - ID of the conversation
   * @param maxTokens - Maximum total tokens
   * @returns Array of messages in chronological order
   */
  async getWithinTokenLimit(
    conversationId: string,
    maxTokens: number
  ): Promise<Message[]> {
    // Get all messages in reverse order (most recent first)
    const allMessages = await db.messages
      .where("conversationId")
      .equals(conversationId)
      .reverse()
      .toArray();

    const result: Message[] = [];
    let tokenCount = 0;

    // Add messages from most recent until we hit the limit
    for (const message of allMessages) {
      const messageTokens = message.tokens || estimateTokens(message.content);
      
      // Stop if adding this message would exceed the limit
      // But always include at least one message
      if (tokenCount + messageTokens > maxTokens && result.length > 0) {
        break;
      }

      result.unshift(message); // Add to beginning to maintain chronological order
      tokenCount += messageTokens;
    }

    return result;
  },

  /**
   * Get a single message by ID
   * @param id - Message ID
   * @returns The message or undefined if not found
   */
  async getById(id: string): Promise<Message | undefined> {
    return db.messages.get(id);
  },

  /**
   * Update a message
   * @param id - Message ID
   * @param updates - Partial message data to update
   */
  async update(id: string, updates: Partial<Omit<Message, "id">>): Promise<void> {
    await db.messages.update(id, updates);
  },

  /**
   * Delete a single message
   * @param id - Message ID
   */
  async delete(id: string): Promise<void> {
    const message = await db.messages.get(id);
    if (!message) return;

    await db.transaction("rw", db.messages, db.conversations, async () => {
      await db.messages.delete(id);

      // Decrement message count in conversation
      const conversation = await db.conversations.get(message.conversationId);
      if (conversation && conversation.messageCount > 0) {
        await db.conversations.update(message.conversationId, {
          messageCount: conversation.messageCount - 1,
          updatedAt: Date.now(),
        });
      }
    });
  },

  /**
   * Delete all messages in a conversation
   * @param conversationId - ID of the conversation
   */
  async deleteByConversation(conversationId: string): Promise<void> {
    await db.transaction("rw", db.messages, db.conversations, async () => {
      await db.messages.where("conversationId").equals(conversationId).delete();

      // Reset message count
      await db.conversations.update(conversationId, {
        messageCount: 0,
        updatedAt: Date.now(),
      });
    });
  },

  /**
   * Count messages in a conversation
   * @param conversationId - ID of the conversation
   * @returns Number of messages
   */
  async count(conversationId: string): Promise<number> {
    return db.messages.where("conversationId").equals(conversationId).count();
  },

  /**
   * Get total token count for a conversation
   * @param conversationId - ID of the conversation
   * @returns Total estimated tokens
   */
  async getTotalTokens(conversationId: string): Promise<number> {
    const messages = await this.getByConversation(conversationId);
    return messages.reduce((total, msg) => total + (msg.tokens || 0), 0);
  },

  /**
   * Search messages by content
   * @param conversationId - ID of the conversation (optional, searches all if not provided)
   * @param query - Search query
   * @returns Array of matching messages
   */
  async search(query: string, conversationId?: string): Promise<Message[]> {
    const lowerQuery = query.toLowerCase();
    
    let collection = db.messages.toCollection();
    
    if (conversationId) {
      collection = db.messages.where("conversationId").equals(conversationId);
    }

    return collection
      .filter((msg) => msg.content.toLowerCase().includes(lowerQuery))
      .toArray();
  },
};