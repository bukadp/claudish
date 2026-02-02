// src/services/chat/chatService.ts
import { createClaudeClient, type ClaudeClient } from "../../services/api";
import { contextBuilder } from "../../services/context";
import { messageService, configService } from "../../services/storage";
import type { SimplifiedResponse } from "../../types/api";

/**
 * Options for sending a message
 */
export interface SendMessageOptions {
  conversationId: string;
  content: string;
  onStream?: (chunk: string) => void;
}

/**
 * Result of sending a message
 */
export interface SendMessageResult {
  userMessageId: string;
  assistantMessageId: string;
  response: SimplifiedResponse;
}

/**
 * High-level chat service that orchestrates API calls and message storage
 */
export class ChatService {
  private client: ClaudeClient | null = null;

  /**
   * Initialize or update the Claude client with current configuration
   */
  private async ensureClient(): Promise<ClaudeClient> {
    const apiKey = await configService.getApiKey();
    if (!apiKey) {
      throw new Error("API key is not configured. Please set it in settings.");
    }

    const apiEndpoint = await configService.getApiEndpoint();

    // Create new client or update existing one
    if (!this.client) {
      this.client = createClaudeClient({ apiKey, apiEndpoint });
    } else {
      this.client.setApiKey(apiKey);
      this.client.setApiEndpoint(apiEndpoint);
    }

    return this.client;
  }

  /**
   * Send a message in a conversation
   * @param options - Send message options
   * @returns Result with message IDs and response
   */
  async sendMessage(options: SendMessageOptions): Promise<SendMessageResult> {
    const { conversationId, content, onStream } = options;

    // 1. Save user message to database
    const userMessage = await messageService.add(conversationId, "user", content);

      // 2. Build API request with context
      const request = await contextBuilder.buildRequest(conversationId);

      // 3. Get Claude client
      const client = await this.ensureClient();

      // 4. Send request to API (with or without streaming)
      let response: SimplifiedResponse;

      if (onStream) {
        response = await client.sendMessageStream(request, onStream);
      } else {
        response = await client.sendMessage(request);
      }

      // 5. Save assistant response to database
      const assistantMessage = await messageService.add(
        conversationId,
        "assistant",
        response.content,
        response.usage?.output_tokens
      );

      return {
        userMessageId: userMessage.id,
        assistantMessageId: assistantMessage.id,
        response,
      };
  }

  /**
   * Send a message without saving to database (useful for testing)
   * @param conversationId - ID of the conversation
   * @returns API response
   */
  async sendMessageDryRun(conversationId: string): Promise<SimplifiedResponse> {
    const request = await contextBuilder.buildRequest(conversationId);
    const client = await this.ensureClient();
    return await client.sendMessage(request);
  }

  /**
   * Regenerate the last assistant response
   * Deletes the last assistant message and generates a new one
   * @param conversationId - ID of the conversation
   * @param onStream - Optional streaming callback
   * @returns New assistant message
   */
  async regenerateLastResponse(
    conversationId: string,
    onStream?: (chunk: string) => void
  ): Promise<SendMessageResult> {
    // Get all messages
    const messages = await messageService.getByConversation(conversationId);

    // Find and delete the last assistant message
    const lastAssistantMessage = [...messages]
      .reverse()
      .find((msg) => msg.role === "assistant");

    if (lastAssistantMessage) {
      await messageService.delete(lastAssistantMessage.id);
    }

    // Find the last user message
    const lastUserMessage = [...messages]
      .reverse()
      .find((msg) => msg.role === "user");

    if (!lastUserMessage) {
      throw new Error("No user message found to regenerate response");
    }

    // Send the request again
    const request = await contextBuilder.buildRequest(conversationId);
    const client = await this.ensureClient();

    let response: SimplifiedResponse;

    if (onStream) {
      response = await client.sendMessageStream(request, onStream);
    } else {
      response = await client.sendMessage(request);
    }

    // Save new assistant response
    const assistantMessage = await messageService.add(
      conversationId,
      "assistant",
      response.content,
      response.usage?.output_tokens
    );

    return {
      userMessageId: lastUserMessage.id,
      assistantMessageId: assistantMessage.id,
      response,
    };
  }

  /**
   * Get context information for a conversation
   * @param conversationId - ID of the conversation
   * @returns Context summary
   */
  async getContextInfo(conversationId: string) {
    return await contextBuilder.getContextSummary(conversationId);
  }

  /**
   * Check if a new message can be added without exceeding token limits
   * @param conversationId - ID of the conversation
   * @param content - Content to add
   * @returns True if within limits
   */
  async canAddMessage(conversationId: string, content: string): Promise<boolean> {
    return await contextBuilder.canAddMessage(conversationId, content);
  }
}

/**
 * Singleton instance of ChatService
 */
export const chatService = new ChatService();