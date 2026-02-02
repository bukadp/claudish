// src/services/context/contextBuilder.ts
import type { ClaudeApiRequest, ClaudeMessage } from "../../types/api";
import { messageService, instructionService, configService } from "../../services/storage";
import { estimateTokens } from "../../utils/tokenCounter";

/**
 * Options for building API context
 */
export interface ContextBuilderOptions {
  conversationId: string;
  maxContextTokens?: number;
  includeProjectInstructions?: boolean;
}

/**
 * Build context for Claude API requests
 */
export class ContextBuilder {
  /**
   * Build a complete API request payload with context
   * @param conversationId - ID of the conversation
   * @param options - Additional options
   * @returns Complete API request payload
   */
  async buildRequest(
    conversationId: string,
    options: {
      maxContextTokens?: number;
      includeProjectInstructions?: boolean;
    } = {}
  ): Promise<ClaudeApiRequest> {
    const {
      maxContextTokens = 100000, // Claude's context window
      includeProjectInstructions = true,
    } = options;

    // Get configuration
    const model = await configService.getModel();
    const maxTokens = await configService.getMaxTokens();
    const temperature = await configService.getTemperature();

    // Get messages within token limit
    const messages = await messageService.getWithinTokenLimit(
      conversationId,
      maxContextTokens
    );

    // Convert to Claude API format
    const apiMessages: ClaudeMessage[] = messages.map((msg) => ({
      role: msg.role,
      content: msg.content,
    }));

    // Build request object
    const request: ClaudeApiRequest = {
      model,
      max_tokens: maxTokens,
      messages: apiMessages,
      temperature,
    };

    // Add project instructions as system prompt if enabled
    if (includeProjectInstructions) {
      const systemPrompt = await this.buildSystemPrompt();
      if (systemPrompt) {
        request.system = systemPrompt;
      }
    }

    return request;
  }

  /**
   * Build system prompt from active project instructions
   * @returns Combined system prompt or undefined
   */
  private async buildSystemPrompt(): Promise<string | undefined> {
    const activeInstructions = await instructionService.getActive();

    if (activeInstructions.length === 0) {
      return undefined;
    }

    // Combine all active instructions
    const combined = activeInstructions
      .map((instruction) => instruction.instructions)
      .join("\n\n");

    return combined;
  }

  /**
   * Estimate total tokens for a conversation
   * @param conversationId - ID of the conversation
   * @returns Estimated total tokens
   */
  async estimateTotalTokens(conversationId: string): Promise<number> {
    const messages = await messageService.getByConversation(conversationId);
    const messageTokens = messages.reduce(
      (total, msg) => total + (msg.tokens || estimateTokens(msg.content)),
      0
    );

    const systemPrompt = await this.buildSystemPrompt();
    const systemTokens = systemPrompt ? estimateTokens(systemPrompt) : 0;

    return messageTokens + systemTokens;
  }

  /**
   * Check if adding a new message would exceed token limit
   * @param conversationId - ID of the conversation
   * @param newMessageContent - Content of the new message
   * @param maxTokens - Maximum allowed tokens
   * @returns True if within limit
   */
  async canAddMessage(
    conversationId: string,
    newMessageContent: string,
    maxTokens: number = 100000
  ): Promise<boolean> {
    const currentTokens = await this.estimateTotalTokens(conversationId);
    const newTokens = estimateTokens(newMessageContent);
    return currentTokens + newTokens <= maxTokens;
  }

  /**
   * Get conversation context summary
   * Useful for debugging or displaying to users
   * @param conversationId - ID of the conversation
   * @returns Context summary
   */
  async getContextSummary(conversationId: string): Promise<{
    totalMessages: number;
    totalTokens: number;
    systemPromptTokens: number;
    hasActiveInstructions: boolean;
  }> {
    const messages = await messageService.getByConversation(conversationId);
    const messageTokens = messages.reduce(
      (total, msg) => total + (msg.tokens || 0),
      0
    );

    const systemPrompt = await this.buildSystemPrompt();
    const systemPromptTokens = systemPrompt ? estimateTokens(systemPrompt) : 0;
    const hasActiveInstructions = !!systemPrompt;

    return {
      totalMessages: messages.length,
      totalTokens: messageTokens + systemPromptTokens,
      systemPromptTokens,
      hasActiveInstructions,
    };
  }
}

/**
 * Singleton instance of ContextBuilder
 */
export const contextBuilder = new ContextBuilder();