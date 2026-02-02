// src/hooks/useConversations.ts
import { useLiveQuery } from "dexie-react-hooks";
import { conversationService } from "../services/storage";
import type { Conversation } from "../services/storage";

/**
 * Hook for managing conversations with reactive updates
 */
export function useConversations() {
  // Reactive query - automatically updates when data changes
  const conversations = useLiveQuery(
    () => conversationService.getAll(),
    []
  );

  /**
   * Create a new conversation
   * @param title - Optional title for the conversation
   * @returns The created conversation
   */
  const createConversation = async (title?: string): Promise<Conversation> => {
    return await conversationService.create(title);
  };

  /**
   * Delete a conversation and all its messages
   * @param id - Conversation ID
   */
  const deleteConversation = async (id: string): Promise<void> => {
    await conversationService.delete(id);
  };

  /**
   * Update conversation title
   * @param id - Conversation ID
   * @param title - New title
   */
  const updateConversationTitle = async (id: string, title: string): Promise<void> => {
    await conversationService.updateTitle(id, title);
  };

  /**
   * Delete multiple conversations
   * @param ids - Array of conversation IDs
   */
  const deleteMultipleConversations = async (ids: string[]): Promise<void> => {
    await conversationService.deleteMultiple(ids);
  };

  /**
   * Search conversations by title
   * @param query - Search query
   * @returns Matching conversations
   */
  const searchConversations = async (query: string): Promise<Conversation[]> => {
    return await conversationService.search(query);
  };

  return {
    conversations: conversations || [],
    isLoading: conversations === undefined,
    createConversation,
    deleteConversation,
    updateConversationTitle,
    deleteMultipleConversations,
    searchConversations,
  };
}