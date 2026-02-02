// src/hooks/useMessages.ts
import { useLiveQuery } from "dexie-react-hooks";
import { messageService } from "../services/storage";
import type { Message } from "../services/storage";

/**
 * Hook for loading messages from a conversation with reactive updates
 * @param conversationId - ID of the conversation to load messages from
 */
export function useMessages(conversationId: string | null) {
  // Reactive query - automatically updates when messages change
  const messages = useLiveQuery(
    () => {
      if (!conversationId) return Promise.resolve([]);
      return messageService.getByConversation(conversationId);
    },
    [conversationId]
  );

  /**
   * Delete a single message
   * @param messageId - Message ID
   */
  const deleteMessage = async (messageId: string): Promise<void> => {
    await messageService.delete(messageId);
  };

  /**
   * Delete all messages in the conversation
   */
  const deleteAllMessages = async (): Promise<void> => {
    if (!conversationId) return;
    await messageService.deleteByConversation(conversationId);
  };

  /**
   * Get total token count for the conversation
   * @returns Total tokens
   */
  const getTotalTokens = async (): Promise<number> => {
    if (!conversationId) return 0;
    return await messageService.getTotalTokens(conversationId);
  };

  /**
   * Search messages in the conversation
   * @param query - Search query
   * @returns Matching messages
   */
  const searchMessages = async (query: string): Promise<Message[]> => {
    if (!conversationId) return [];
    return await messageService.search(query, conversationId);
  };

  return {
    messages: messages || [],
    isLoading: messages === undefined,
    deleteMessage,
    deleteAllMessages,
    getTotalTokens,
    searchMessages,
  };
}