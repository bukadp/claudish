// src/components/chat/EmptyState.tsx
import { Box, Typography, Button, Stack } from "@mui/material";
import { Add as AddIcon, Settings as SettingsIcon } from "@mui/icons-material";
import { useActiveConversation, useConfig } from "../../hooks";
import { useState } from "react";
import { SettingsDialog } from "../../components/settings/SettingsDialog";

/**
 * Empty state when no conversation is selected
 */
export function EmptyState() {
  const { createAndSetActive } = useActiveConversation();
  const { hasApiKey } = useConfig();
  const [settingsOpen, setSettingsOpen] = useState(false);

  const handleNewChat = async () => {
    await createAndSetActive();
  };

  return (
    <Box
      sx={{
        flex: 1,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        p: 3,
        bgcolor: "background.default",
      }}
    >
      <Stack spacing={4} alignItems="center" maxWidth={500}>
        {/* Logo/Icon */}
        <Box
          sx={{
            width: 64,
            height: 64,
            borderRadius: 2,
            bgcolor: "#2D2D2D",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "white",
            fontSize: "2rem",
            fontWeight: "bold",
          }}
        >
          C
        </Box>

        {/* Title */}
        <Typography variant="h4" textAlign="center" fontWeight="600" color="text.primary">
          Claude Chat
        </Typography>

        {/* Description */}
        <Typography variant="body1" textAlign="center" color="text.secondary" sx={{ lineHeight: 1.6 }}>
          {hasApiKey
            ? "Start a new conversation or select one from the sidebar to continue chatting."
            : "Configure your Claude API key to begin using the chat interface."}
        </Typography>

        {/* Actions */}
        <Stack direction="row" spacing={2}>
          {hasApiKey ? (
            <Button
              variant="contained"
              size="large"
              startIcon={<AddIcon />}
              onClick={handleNewChat}
            >
              New Conversation
            </Button>
          ) : (
            <Button
              variant="contained"
              size="large"
              startIcon={<SettingsIcon />}
              onClick={() => setSettingsOpen(true)}
            >
              Configure API Key
            </Button>
          )}
        </Stack>

        {/* Features list */}
        <Stack spacing={1.5} sx={{ mt: 2, width: "100%" }}>
          <Typography variant="body2" color="text.secondary" sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Box component="span" sx={{ fontSize: "1.2em" }}>✨</Box>
            Real-time streaming responses
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Box component="span" sx={{ fontSize: "1.2em" }}>💾</Box>
            Automatic conversation history
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Box component="span" sx={{ fontSize: "1.2em" }}>🎯</Box>
            Project instructions support
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Box component="span" sx={{ fontSize: "1.2em" }}>⚡</Box>
            Powered by Claude Sonnet 4.5
          </Typography>
        </Stack>
      </Stack>

      <SettingsDialog open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </Box>
  );
}