// src/types/chat.ts

/**
 * Message role types supported by Claude API
 */
export type MessageRole = "user" | "assistant";

/**
 * Represents a single message in a conversation
 */
export interface Message {
  id: string;
  conversationId: string;
  role: MessageRole;
  content: string;
  timestamp: number;
  tokens?: number; // Optional: estimated or actual token count
}

/**
 * Represents a conversation with metadata
 */
export interface Conversation {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messageCount: number;
}

/**
 * Input for creating a new message
 */
export interface CreateMessageInput {
  conversationId: string;
  role: MessageRole;
  content: string;
  tokens?: number;
}

/**
 * Input for creating a new conversation
 */
export interface CreateConversationInput {
  title?: string;
}