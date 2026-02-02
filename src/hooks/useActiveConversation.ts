// src/hooks/useActiveConversation.ts
import { useState, useCallback, useEffect } from "react";
import { conversationService } from "../services/storage";
import type { Conversation } from "../services/storage";

/**
 * Hook for managing the currently active conversation
 * Persists selection to localStorage
 */
export function useActiveConversation() {
  const [activeConversationId, setActiveConversationId] = useState<string | null>(() => {
    // Try to restore from localStorage
    const stored = localStorage.getItem("activeConversationId");
    return stored || null;
  });

  const [activeConversation, setActiveConversation] = useState<Conversation | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  /**
   * Load active conversation details
   */
  const loadActiveConversation = useCallback(async (id: string | null) => {
    if (!id) {
      setActiveConversation(null);
      return;
    }

    setIsLoading(true);
    try {
      const conversation = await conversationService.getById(id);
      setActiveConversation(conversation || null);
    } catch (error) {
      console.error("Failed to load active conversation:", error);
      setActiveConversation(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Set active conversation
   * @param id - Conversation ID or null to clear
   */
  const setActive = useCallback((id: string | null) => {
    setActiveConversationId(id);
    
    // Persist to localStorage
    if (id) {
      localStorage.setItem("activeConversationId", id);
    } else {
      localStorage.removeItem("activeConversationId");
    }
  }, []);

  /**
   * Create and set as active
   * @param title - Optional title
   * @returns The created conversation
   */
  const createAndSetActive = useCallback(async (title?: string): Promise<Conversation> => {
    const conversation = await conversationService.create(title);
    setActive(conversation.id);
    return conversation;
  }, [setActive]);

  /**
   * Clear active conversation
   */
  const clearActive = useCallback(() => {
    setActive(null);
  }, [setActive]);

  // Load conversation details when ID changes
  useEffect(() => {
    loadActiveConversation(activeConversationId);
  }, [activeConversationId, loadActiveConversation]);

  return {
    activeConversationId,
    activeConversation,
    isLoading,
    setActive,
    createAndSetActive,
    clearActive,
  };
}