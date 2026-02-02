// src/components/chat/MessageList.tsx
import { useEffect, useRef } from "react";
import { Box, CircularProgress, IconButton, Tooltip } from "@mui/material";
import { Refresh as RefreshIcon } from "@mui/icons-material";
import type { Message } from "../../services/storage";
import { MessageItem } from "./MessageItem";

interface MessageListProps {
  messages: Message[];
  isLoading: boolean;
  isStreaming?: boolean;
  streamingText?: string;
  onRegenerate?: () => void;
  isRegenerating?: boolean;
}

/**
 * Message list component with auto-scroll and streaming support
 */
export function MessageList({
  messages,
  isLoading,
  isStreaming = false,
  streamingText = "",
  onRegenerate,
  isRegenerating = false,
}: MessageListProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when messages change or streaming updates
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamingText]);

  if (isLoading) {
    return (
      <Box
        sx={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box
      ref={scrollRef}
      sx={{
        flex: 1,
        overflow: "auto",
        px: 2,
        py: 3,
      }}
    >
      {messages.map((message, index) => {
        const isLastAssistantMessage =
          message.role === "assistant" &&
          index === messages.length - 1;

        return (
          <Box key={message.id} sx={{ position: "relative" }}>
            <MessageItem message={message} />

            {/* Regenerate button on last assistant message */}
            {isLastAssistantMessage && onRegenerate && !isStreaming && (
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "flex-start",
                  mt: 1,
                  ml: 6,
                }}
              >
                <Tooltip title="Regenerate response">
                  <IconButton
                    size="small"
                    onClick={onRegenerate}
                    disabled={isRegenerating}
                  >
                    <RefreshIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Box>
            )}
          </Box>
        );
      })}

      {/* Streaming message */}
      {isStreaming && streamingText && (
        <MessageItem
          message={{
            id: "streaming",
            conversationId: "",
            role: "assistant",
            content: streamingText,
            timestamp: 0, // Placeholder for streaming message
          }}
          isStreaming
        />
      )}

      {/* Auto-scroll anchor */}
      <div ref={bottomRef} />
    </Box>
  );
}