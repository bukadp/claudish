// src/components/chat/ChatContainer.tsx
import { Box } from "@mui/material";
import { Sidebar } from "../../components/sidebar/Sidebar";
import { MessageList } from "./MessageList";
import { ChatInput } from "./ChatInput";
import { Header } from "../../components/common/Header";
import { useActiveConversation, useMessages, useChat } from "../../hooks";
import { EmptyState } from "./EmptyState";

/**
 * Main chat container component
 * Orchestrates the entire chat interface
 */
export function ChatContainer() {
  const { activeConversationId, activeConversation } = useActiveConversation();
  const { messages, isLoading: messagesLoading } = useMessages(activeConversationId);
  const { sendMessage, regenerateResponse, isSending, isStreaming, streamingText, error, clearError } = useChat(activeConversationId);

  const handleSendMessage = async (content: string) => {
    const result = await sendMessage(content, true); // Enable streaming
    return result !== null;
  };

  const handleRegenerate = async () => {
    await regenerateResponse(true);
  };

  return (
    <Box sx={{ display: "flex", height: "100vh", overflow: "hidden" }}>
      {/* Sidebar */}
      <Sidebar />

      {/* Main chat area */}
      <Box
        sx={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        {/* Header */}
        <Header
          conversationTitle={activeConversation?.title || ""}
          conversationId={activeConversationId}
        />

        {/* Messages or empty state */}
        {activeConversationId ? (
          <>
            <MessageList
              messages={messages}
              isLoading={messagesLoading}
              isStreaming={isStreaming}
              streamingText={streamingText}
              onRegenerate={handleRegenerate}
              isRegenerating={isSending}
            />

            <ChatInput
              onSendMessage={handleSendMessage}
              disabled={isSending}
              error={error}
              onClearError={clearError}
            />
          </>
        ) : (
          <EmptyState />
        )}
      </Box>
    </Box>
  );
}