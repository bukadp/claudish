// src/hooks/useChat.ts
import { useState, useCallback } from "react";
import { chatService } from "../services/chat";
import type { SendMessageResult } from "../services/chat";
import { ApiKeyError, RateLimitError, NetworkError } from "../services/api";

/**
 * Error type for chat operations
 */
export interface ChatError {
  message: string;
  type: "api_key" | "rate_limit" | "network" | "unknown";
}

/**
 * Hook for sending messages and managing chat state
 * @param conversationId - ID of the conversation
 */
export function useChat(conversationId: string | null) {
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<ChatError | null>(null);
  const [streamingText, setStreamingText] = useState<string>("");
  const [isStreaming, setIsStreaming] = useState(false);

  /**
   * Send a message in the conversation
   * @param content - Message content
   * @param enableStreaming - Whether to enable streaming
   * @returns Send result or null if error
   */
  const sendMessage = useCallback(
    async (content: string, enableStreaming: boolean = true): Promise<SendMessageResult | null> => {
      if (!conversationId) {
        setError({
          message: "No conversation selected",
          type: "unknown",
        });
        return null;
      }

      if (!content.trim()) {
        setError({
          message: "Message cannot be empty",
          type: "unknown",
        });
        return null;
      }

      setIsSending(true);
      setError(null);
      setStreamingText("");

      try {
        const result = await chatService.sendMessage({
          conversationId,
          content: content.trim(),
          onStream: enableStreaming
            ? (chunk) => {
                setIsStreaming(true);
                setStreamingText((prev) => prev + chunk);
              }
            : undefined,
        });

        setIsStreaming(false);
        setStreamingText("");
        return result;
      } catch (err) {
        setIsStreaming(false);
        setStreamingText("");

        // Parse error type
        let chatError: ChatError;

        if (err instanceof ApiKeyError) {
          chatError = {
            message: "API key is missing or invalid. Please configure it in settings.",
            type: "api_key",
          };
        } else if (err instanceof RateLimitError) {
          chatError = {
            message: "Rate limit exceeded. Please wait a moment and try again.",
            type: "rate_limit",
          };
        } else if (err instanceof NetworkError) {
          chatError = {
            message: "Network error. Please check your connection and try again.",
            type: "network",
          };
        } else if (err instanceof Error) {
          chatError = {
            message: err.message,
            type: "unknown",
          };
        } else {
          chatError = {
            message: "An unknown error occurred",
            type: "unknown",
          };
        }

        setError(chatError);
        return null;
      } finally {
        setIsSending(false);
      }
    },
    [conversationId]
  );

  /**
   * Regenerate the last assistant response
   * @param enableStreaming - Whether to enable streaming
   * @returns Send result or null if error
   */
  const regenerateResponse = useCallback(
    async (enableStreaming: boolean = true): Promise<SendMessageResult | null> => {
      if (!conversationId) {
        setError({
          message: "No conversation selected",
          type: "unknown",
        });
        return null;
      }

      setIsSending(true);
      setError(null);
      setStreamingText("");

      try {
        const result = await chatService.regenerateLastResponse(
          conversationId,
          enableStreaming
            ? (chunk) => {
                setIsStreaming(true);
                setStreamingText((prev) => prev + chunk);
              }
            : undefined
        );

        setIsStreaming(false);
        setStreamingText("");
        return result;
      } catch (err) {
        setIsStreaming(false);
        setStreamingText("");

        let chatError: ChatError;

        if (err instanceof ApiKeyError) {
          chatError = {
            message: "API key is missing or invalid. Please configure it in settings.",
            type: "api_key",
          };
        } else if (err instanceof RateLimitError) {
          chatError = {
            message: "Rate limit exceeded. Please wait a moment and try again.",
            type: "rate_limit",
          };
        } else if (err instanceof NetworkError) {
          chatError = {
            message: "Network error. Please check your connection and try again.",
            type: "network",
          };
        } else if (err instanceof Error) {
          chatError = {
            message: err.message,
            type: "unknown",
          };
        } else {
          chatError = {
            message: "An unknown error occurred",
            type: "unknown",
          };
        }

        setError(chatError);
        return null;
      } finally {
        setIsSending(false);
      }
    },
    [conversationId]
  );

  /**
   * Clear error state
   */
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  /**
   * Get context information for the conversation
   */
  const getContextInfo = useCallback(async () => {
    if (!conversationId) return null;
    return await chatService.getContextInfo(conversationId);
  }, [conversationId]);

  /**
   * Check if a message can be added without exceeding token limits
   */
  const canAddMessage = useCallback(
    async (content: string): Promise<boolean> => {
      if (!conversationId) return false;
      return await chatService.canAddMessage(conversationId, content);
    },
    [conversationId]
  );

  return {
    sendMessage,
    regenerateResponse,
    isSending,
    isStreaming,
    streamingText,
    error,
    clearError,
    getContextInfo,
    canAddMessage,
  };
}