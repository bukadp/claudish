// src/components/chat/ChatInput.tsx
import { useState, useRef, useEffect } from "react";
import { Box, TextField, IconButton, Alert, Collapse } from "@mui/material";
import { Send as SendIcon } from "@mui/icons-material";
import type { ChatError } from "../../hooks";

interface ChatInputProps {
  onSendMessage: (content: string) => Promise<boolean>;
  disabled?: boolean;
  error?: ChatError | null;
  onClearError?: () => void;
}

/**
 * Chat input component with multi-line support
 */
export function ChatInput({
  onSendMessage,
  disabled = false,
  error = null,
  onClearError,
}: ChatInputProps) {
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Focus input when component mounts
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSend = async () => {
    if (!input.trim() || disabled || isSending) return;

    setIsSending(true);
    const content = input.trim();
    setInput(""); // Clear immediately for better UX

    try {
      const success = await onSendMessage(content);
      if (!success) {
        // Restore input if failed
        setInput(content);
      }
    } finally {
      setIsSending(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    // Send on Enter (without Shift)
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  };

  return (
    <Box sx={{ borderTop: 1, borderColor: "divider" }}>
      {/* Error alert */}
      <Collapse in={!!error}>
        <Alert
          severity="error"
          onClose={onClearError}
          sx={{ mx: 2, mt: 2, borderRadius: 1 }}
        >
          {error?.message}
        </Alert>
      </Collapse>

      {/* Input area */}
      <Box
        sx={{
          p: 2,
          display: "flex",
          gap: 1,
          alignItems: "flex-end",
        }}
      >
        <TextField
          inputRef={inputRef}
          fullWidth
          multiline
          maxRows={6}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message... (Shift+Enter for new line)"
          disabled={disabled || isSending}
          variant="outlined"
          sx={{
            "& .MuiOutlinedInput-root": {
              borderRadius: 3,
            },
          }}
        />

        <IconButton
          color="primary"
          onClick={handleSend}
          disabled={!input.trim() || disabled || isSending}
          sx={{
            bgcolor: "primary.main",
            color: "white",
            "&:hover": {
              bgcolor: "primary.dark",
            },
            "&.Mui-disabled": {
              bgcolor: "action.disabledBackground",
            },
          }}
        >
          <SendIcon />
        </IconButton>
      </Box>
    </Box>
  );
}