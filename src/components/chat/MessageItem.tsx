// src/components/chat/MessageItem.tsx
import { Box, Typography, Avatar } from "@mui/material";
import { Person as PersonIcon, SmartToy as BotIcon } from "@mui/icons-material";
import type { Message } from "../../services/storage";
import { markdownToHtml } from "../../utils/messageFormatter";

interface MessageItemProps {
  message: Message;
  isStreaming?: boolean;
}

/**
 * Individual message item with role-based styling
 */
export function MessageItem({ message, isStreaming = false }: MessageItemProps) {
  const isUser = message.role === "user";

  return (
    <Box
      sx={{
        display: "flex",
        gap: 2,
        mb: 3,
        alignItems: "flex-start",
        px: 2,
      }}
    >
      {/* Avatar */}
      <Avatar
        sx={{
          width: 30,
          height: 30,
          bgcolor: isUser ? "#2D2D2D" : "#D97706",
          fontSize: "0.875rem",
        }}
      >
        {isUser ? <PersonIcon fontSize="small" /> : <BotIcon fontSize="small" />}
      </Avatar>

      {/* Message content */}
      <Box sx={{ flex: 1, minWidth: 0 }}>
        {/* Role label */}
        <Typography
          variant="caption"
          fontWeight="600"
          color="text.primary"
          sx={{ mb: 0.5, display: "block" }}
        >
          {isUser ? "You" : "Claude"}
          {isStreaming && " is typing..."}
        </Typography>

        {/* Message content */}
        <Box
          sx={{
            color: "text.primary",
            "& p": {
              my: 1,
              lineHeight: 1.6,
              "&:first-of-type": { mt: 0 },
              "&:last-of-type": { mb: 0 },
            },
            "& pre": {
              bgcolor: "#1E1E1E",
              color: "#D4D4D4",
              p: 2,
              borderRadius: 1,
              overflow: "auto",
              my: 1.5,
              border: "1px solid #333",
            },
            "& code": {
              bgcolor: "#F3F4F6",
              color: "#2D2D2D",
              px: 0.75,
              py: 0.25,
              borderRadius: 0.5,
              fontSize: "0.875em",
              fontFamily: "monospace",
            },
            "& pre code": {
              bgcolor: "transparent",
              color: "inherit",
              p: 0,
            },
            "& ul, & ol": {
              my: 1,
              pl: 3,
            },
            "& li": {
              my: 0.5,
            },
            "& blockquote": {
              borderLeft: 3,
              borderColor: "#E5E7EB",
              pl: 2,
              ml: 0,
              my: 1.5,
              color: "text.secondary",
            },
            "& a": {
              color: "#2563EB",
              textDecoration: "underline",
            },
            "& h1, & h2, & h3, & h4, & h5, & h6": {
              mt: 2,
              mb: 1,
              fontWeight: 600,
            },
          }}
        >
          {isUser ? (
            // User messages: plain text with line breaks
            <Typography
              variant="body1"
              sx={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}
            >
              {message.content}
            </Typography>
          ) : (
            // Assistant messages: render markdown
            <Typography
              variant="body1"
              component="div"
              sx={{ wordBreak: "break-word" }}
              dangerouslySetInnerHTML={{
                __html: markdownToHtml(message.content),
              }}
            />
          )}
        </Box>
      </Box>
    </Box>
  );
}