// src/components/sidebar/Sidebar.tsx
import { useState } from "react";
import {
  Box,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  IconButton,
  Typography,
  Button,
  Divider,
  TextField,
  Menu,
  MenuItem,
} from "@mui/material";
import {
  Add as AddIcon,
  MoreVert as MoreIcon,
  Search as SearchIcon,
  Settings as SettingsIcon,
} from "@mui/icons-material";
import { useConversations, useActiveConversation } from "../../hooks";
import { messageService } from "../../services/storage";
import { SettingsDialog } from "../../components/settings/SettingsDialog";

const DRAWER_WIDTH = 280;

/**
 * Sidebar component with conversation list
 */
export function Sidebar() {
  const [searchQuery, setSearchQuery] = useState("");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState<{ element: HTMLElement; conversationId: string } | null>(null);

  const { conversations, deleteConversation, updateConversationTitle } = useConversations();
  const { activeConversationId, setActive, createAndSetActive } = useActiveConversation();

  const handleNewChat = async () => {
    // Check if there's already an active empty conversation
    if (activeConversationId) {
      const messages = await messageService.count(activeConversationId);
      if (messages === 0) {
        // Already have an empty conversation, just keep it active
        return;
      }
    }
    
    // Create new conversation only if current one has messages
    await createAndSetActive();
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, conversationId: string) => {
    event.stopPropagation();
    setMenuAnchor({ element: event.currentTarget, conversationId });
  };

  const handleMenuClose = () => {
    setMenuAnchor(null);
  };

  const handleDelete = async () => {
    if (menuAnchor) {
      await deleteConversation(menuAnchor.conversationId);
      if (activeConversationId === menuAnchor.conversationId) {
        setActive(null);
      }
    }
    handleMenuClose();
  };

  const handleRename = async () => {
    if (menuAnchor) {
      const newTitle = prompt("Enter new title:");
      if (newTitle) {
        await updateConversationTitle(menuAnchor.conversationId, newTitle);
      }
    }
    handleMenuClose();
  };

  // Filter conversations based on search
  const filteredConversations = conversations.filter((conv) =>
    conv.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      <Drawer
        variant="permanent"
        sx={{
          width: DRAWER_WIDTH,
          flexShrink: 0,
          "& .MuiDrawer-paper": {
            width: DRAWER_WIDTH,
            boxSizing: "border-box",
            borderRight: 1,
            borderColor: "divider",
          },
        }}
      >
        <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
          {/* Header with New Chat button */}
          <Box sx={{ p: 2 }}>
            <Button
              fullWidth
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleNewChat}
              sx={{ mb: 2 }}
            >
              New Chat
            </Button>

            {/* Search */}
            <TextField
              fullWidth
              size="small"
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              InputProps={{
                startAdornment: <SearchIcon sx={{ mr: 1, color: "text.secondary" }} />,
              }}
            />
          </Box>

          <Divider />

          {/* Conversation list */}
          <List sx={{ flex: 1, overflow: "auto", py: 0 }}>
            {filteredConversations.length === 0 ? (
              <Box sx={{ p: 3, textAlign: "center" }}>
                <Typography variant="body2" color="text.secondary">
                  {searchQuery ? "No conversations found" : "No conversations yet"}
                </Typography>
              </Box>
            ) : (
              filteredConversations.map((conversation) => (
                <ListItem
                  key={conversation.id}
                  disablePadding
                  secondaryAction={
                    <IconButton
                      edge="end"
                      size="small"
                      onClick={(e) => handleMenuOpen(e, conversation.id)}
                    >
                      <MoreIcon />
                    </IconButton>
                  }
                >
                  <ListItemButton
                    selected={conversation.id === activeConversationId}
                    onClick={() => setActive(conversation.id)}
                  >
                    <ListItemText
                      primary={conversation.title}
                      secondary={`${conversation.messageCount} messages`}
                      primaryTypographyProps={{
                        noWrap: true,
                        variant: "body2",
                      }}
                      secondaryTypographyProps={{
                        variant: "caption",
                      }}
                    />
                  </ListItemButton>
                </ListItem>
              ))
            )}
          </List>

          <Divider />

          {/* Settings button */}
          <Box sx={{ p: 2 }}>
            <Button
              fullWidth
              startIcon={<SettingsIcon />}
              onClick={() => setSettingsOpen(true)}
            >
              Settings
            </Button>
          </Box>
        </Box>
      </Drawer>

      {/* Context menu */}
      <Menu
        anchorEl={menuAnchor?.element}
        open={Boolean(menuAnchor)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={handleRename}>Rename</MenuItem>
        <MenuItem onClick={handleDelete} sx={{ color: "error.main" }}>
          Delete
        </MenuItem>
      </Menu>

      {/* Settings dialog */}
      <SettingsDialog open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </>
  );
}