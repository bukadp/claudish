// src/components/common/Header.tsx
import { AppBar, Toolbar, Typography, IconButton, Menu, MenuItem, Box } from "@mui/material";
import { MoreVert as MoreIcon } from "@mui/icons-material";
import { useState } from "react";
import { useConversations, useActiveConversation } from "../../hooks";

interface HeaderProps {
  conversationTitle: string;
  conversationId: string | null;
}

/**
 * App header with conversation title and actions
 */
export function Header({ conversationTitle, conversationId }: HeaderProps) {
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const { deleteConversation, updateConversationTitle } = useConversations();
  const { clearActive } = useActiveConversation();

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setMenuAnchor(event.currentTarget);
  };

  const handleMenuClose = () => {
    setMenuAnchor(null);
  };

  const handleRename = async () => {
    if (conversationId) {
      const newTitle = prompt("Enter new title:", conversationTitle);
      if (newTitle) {
        await updateConversationTitle(conversationId, newTitle);
      }
    }
    handleMenuClose();
  };

  const handleDelete = async () => {
    if (conversationId && confirm("Delete this conversation?")) {
      await deleteConversation(conversationId);
      clearActive();
    }
    handleMenuClose();
  };

  return (
    <AppBar
      position="static"
      elevation={0}
      sx={{
        bgcolor: "background.paper",
        borderBottom: 1,
        borderColor: "divider",
      }}
    >
      <Toolbar>
        {/* Title */}
        <Box sx={{ flex: 1 }}>
          <Typography variant="h6" color="text.primary" noWrap>
            {conversationTitle || "Claude Chat"}
          </Typography>
        </Box>

        {/* Menu button (only if conversation is active) */}
        {conversationId && (
          <>
            <IconButton
              edge="end"
              color="default"
              onClick={handleMenuOpen}
            >
              <MoreIcon />
            </IconButton>

            <Menu
              anchorEl={menuAnchor}
              open={Boolean(menuAnchor)}
              onClose={handleMenuClose}
            >
              <MenuItem onClick={handleRename}>Rename conversation</MenuItem>
              <MenuItem onClick={handleDelete} sx={{ color: "error.main" }}>
                Delete conversation
              </MenuItem>
            </Menu>
          </>
        )}
      </Toolbar>
    </AppBar>
  );
}