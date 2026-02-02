// src/components/demo/HooksDemo.tsx
import { useState } from "react";
import {
  Box,
  Button,
  TextField,
  Typography,
  Paper,
  Stack,
  Chip,
  CircularProgress,
  Alert,
  Divider,
} from "@mui/material";
import {
  useConversations,
  useMessages,
  useChat,
  useConfig,
  useProjectInstructions,
  useActiveConversation,
} from "../../hooks";

/**
 * Demo component showcasing all React hooks
 * This demonstrates the complete functionality before building the full UI
 */
export function HooksDemo() {
  const [messageInput, setMessageInput] = useState("");

  // Hooks
  const { conversations, isLoading: conversationsLoading } = useConversations();
  const { activeConversationId, setActive, createAndSetActive } = useActiveConversation();
  const { messages, isLoading: messagesLoading } = useMessages(activeConversationId);
  const { sendMessage, isSending, isStreaming, streamingText, error, clearError } = useChat(activeConversationId);
  const { config, hasApiKey, updateApiKey } = useConfig();
  const { instructions, activeInstructions } = useProjectInstructions();

  const handleCreateConversation = async () => {
    await createAndSetActive("New Chat");
  };

  const handleSendMessage = async () => {
    if (!messageInput.trim()) return;

    const result = await sendMessage(messageInput, true);
    if (result) {
      setMessageInput("");
    }
  };

  return (
    <Box sx={{ p: 3, maxWidth: 1200, mx: "auto" }}>
      <Typography variant="h4" gutterBottom>
        React Hooks Demo
      </Typography>

      {/* Configuration Status */}
      <Paper sx={{ p: 2, mb: 2 }}>
        <Typography variant="h6" gutterBottom>
          Configuration
        </Typography>
        {config ? (
          <Stack spacing={1}>
            <Typography variant="body2">
              API Key: {hasApiKey ? "✅ Configured" : "❌ Not configured"}
            </Typography>
            <Typography variant="body2">Model: {config.model}</Typography>
            <Typography variant="body2">Max Tokens: {config.maxTokens}</Typography>
            <Typography variant="body2">Temperature: {config.temperature}</Typography>
            <Typography variant="body2">Max Context: {config.maxContextTokens}</Typography>
            {!hasApiKey && (
              <TextField
                size="small"
                label="Set API Key"
                placeholder="sk-ant-xxxxx"
                onBlur={(e) => e.target.value && updateApiKey(e.target.value)}
              />
            )}
          </Stack>
        ) : (
          <CircularProgress size={24} />
        )}
      </Paper>

      {/* Project Instructions */}
      <Paper sx={{ p: 2, mb: 2 }}>
        <Typography variant="h6" gutterBottom>
          Project Instructions ({instructions.length})
        </Typography>
        {activeInstructions.length > 0 ? (
          <Stack direction="row" spacing={1}>
            {activeInstructions.map((inst) => (
              <Chip key={inst.id} label={inst.name} color="primary" size="small" />
            ))}
          </Stack>
        ) : (
          <Typography variant="body2" color="text.secondary">
            No active instructions
          </Typography>
        )}
      </Paper>

      {/* Conversations */}
      <Paper sx={{ p: 2, mb: 2 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h6">
            Conversations ({conversations.length})
          </Typography>
          <Button
            variant="contained"
            onClick={handleCreateConversation}
            disabled={conversationsLoading}
          >
            New Chat
          </Button>
        </Stack>

        {conversationsLoading ? (
          <CircularProgress size={24} />
        ) : conversations.length > 0 ? (
          <Stack spacing={1}>
            {conversations.slice(0, 5).map((conv) => (
              <Box
                key={conv.id}
                onClick={() => setActive(conv.id)}
                sx={{
                  p: 1,
                  cursor: "pointer",
                  bgcolor: conv.id === activeConversationId ? "primary.main" : "grey.100",
                  color: conv.id === activeConversationId ? "white" : "inherit",
                  borderRadius: 1,
                  "&:hover": {
                    bgcolor: conv.id === activeConversationId ? "primary.dark" : "grey.200",
                  },
                }}
              >
                <Typography variant="body2" noWrap>
                  {conv.title}
                </Typography>
                <Typography variant="caption" color="inherit">
                  {conv.messageCount} messages
                </Typography>
              </Box>
            ))}
          </Stack>
        ) : (
          <Typography variant="body2" color="text.secondary">
            No conversations yet. Create one to get started!
          </Typography>
        )}
      </Paper>

      {/* Messages */}
      {activeConversationId && (
        <Paper sx={{ p: 2, mb: 2 }}>
          <Typography variant="h6" gutterBottom>
            Messages
          </Typography>

          {messagesLoading ? (
            <CircularProgress size={24} />
          ) : messages.length > 0 ? (
            <Stack spacing={2} sx={{ maxHeight: 400, overflow: "auto" }}>
              {messages.map((msg) => (
                <Box
                  key={msg.id}
                  sx={{
                    p: 2,
                    bgcolor: msg.role === "user" ? "primary.light" : "grey.100",
                    borderRadius: 2,
                  }}
                >
                  <Typography variant="caption" fontWeight="bold">
                    {msg.role === "user" ? "You" : "Claude"}
                  </Typography>
                  <Typography variant="body2" sx={{ whiteSpace: "pre-wrap" }}>
                    {msg.content}
                  </Typography>
                </Box>
              ))}

              {/* Streaming text */}
              {isStreaming && streamingText && (
                <Box sx={{ p: 2, bgcolor: "grey.100", borderRadius: 2 }}>
                  <Typography variant="caption" fontWeight="bold">
                    Claude (streaming...)
                  </Typography>
                  <Typography variant="body2" sx={{ whiteSpace: "pre-wrap" }}>
                    {streamingText}
                  </Typography>
                </Box>
              )}
            </Stack>
          ) : (
            <Typography variant="body2" color="text.secondary">
              No messages yet. Send one below!
            </Typography>
          )}

          <Divider sx={{ my: 2 }} />

          {/* Error display */}
          {error && (
            <Alert severity="error" onClose={clearError} sx={{ mb: 2 }}>
              {error.message}
            </Alert>
          )}

          {/* Message input */}
          <Stack direction="row" spacing={1}>
            <TextField
              fullWidth
              size="small"
              placeholder="Type a message..."
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && !e.shiftKey && handleSendMessage()}
              disabled={isSending || !hasApiKey}
              multiline
              maxRows={4}
            />
            <Button
              variant="contained"
              onClick={handleSendMessage}
              disabled={isSending || !messageInput.trim() || !hasApiKey}
            >
              {isSending ? <CircularProgress size={24} /> : "Send"}
            </Button>
          </Stack>
        </Paper>
      )}

      {!activeConversationId && (
        <Paper sx={{ p: 4, textAlign: "center" }}>
          <Typography variant="body1" color="text.secondary">
            Select a conversation or create a new one to start chatting
          </Typography>
        </Paper>
      )}
    </Box>
  );
}