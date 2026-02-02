// src/components/settings/ProjectInstructionsTab.tsx
import { useState } from "react";
import {
  Box,
  Button,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  Typography,
  Tooltip,
} from "@mui/material";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  RadioButtonChecked as ActiveIcon,
  RadioButtonUnchecked as InactiveIcon,
} from "@mui/icons-material";
import { useProjectInstructions } from "../../hooks";

/**
 * Project instructions management tab
 */
export function ProjectInstructionsTab() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [instructions, setInstructions] = useState("");

  const {
    instructions: allInstructions,
    createInstruction,
    updateInstruction,
    deleteInstruction,
    toggleInstruction,
  } = useProjectInstructions();

  const handleNew = () => {
    setEditingId(null);
    setName("");
    setInstructions("");
    setDialogOpen(true);
  };

  const handleEdit = (id: string) => {
    const instruction = allInstructions.find((i) => i.id === id);
    if (instruction) {
      setEditingId(id);
      setName(instruction.name);
      setInstructions(instruction.instructions);
      setDialogOpen(true);
    }
  };

  const handleSave = async () => {
    if (!name.trim() || !instructions.trim()) return;

    if (editingId) {
      await updateInstruction(editingId, { name, instructions });
    } else {
      await createInstruction(name, instructions, false);
    }

    setDialogOpen(false);
  };

  const handleDelete = async (id: string) => {
    if (confirm("Delete this instruction?")) {
      await deleteInstruction(id);
    }
  };

  return (
    <Box sx={{ pt: 2 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
        <Typography variant="body2" color="text.secondary">
          Project instructions are included as system prompts. Multiple can be active simultaneously.
        </Typography>
        <Button startIcon={<AddIcon />} onClick={handleNew} variant="contained" size="small">
          New
        </Button>
      </Box>

      {allInstructions.length === 0 ? (
        <Box sx={{ textAlign: "center", py: 4 }}>
          <Typography variant="body2" color="text.secondary">
            No project instructions yet. Create one to get started.
          </Typography>
        </Box>
      ) : (
        <List>
          {allInstructions.map((instruction) => (
            <ListItem
              key={instruction.id}
              sx={{
                border: 1,
                borderColor: instruction.isActive ? "primary.main" : "divider",
                bgcolor: instruction.isActive ? "rgba(45, 45, 45, 0.02)" : "transparent",
                borderRadius: 1,
                mb: 1,
                transition: "all 0.2s",
              }}
            >
              <ListItemText
                primary={
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    {instruction.name}
                    {instruction.isActive && (
                      <Chip label="Active" size="small" color="primary" />
                    )}
                  </Box>
                }
                secondary={instruction.instructions.substring(0, 100) + "..."}
              />
              <ListItemSecondaryAction>
                <Tooltip title={instruction.isActive ? "Deactivate" : "Activate"}>
                  <IconButton
                    edge="end"
                    onClick={() => toggleInstruction(instruction.id)}
                    color={instruction.isActive ? "primary" : "default"}
                    sx={{ mr: 1 }}
                  >
                    {instruction.isActive ? (
                      <ActiveIcon />
                    ) : (
                      <InactiveIcon />
                    )}
                  </IconButton>
                </Tooltip>
                <Tooltip title="Edit">
                  <IconButton edge="end" onClick={() => handleEdit(instruction.id)} sx={{ mr: 1 }}>
                    <EditIcon />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Delete">
                  <IconButton edge="end" onClick={() => handleDelete(instruction.id)}>
                    <DeleteIcon />
                  </IconButton>
                </Tooltip>
              </ListItemSecondaryAction>
            </ListItem>
          ))}
        </List>
      )}

      {/* Edit Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>{editingId ? "Edit" : "New"} Project Instruction</DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 1 }}>
            <TextField
              label="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Chrome Extension Helper"
              fullWidth
              autoFocus
            />
            <TextField
              label="Instructions"
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="You are an expert developer..."
              multiline
              rows={10}
              fullWidth
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleSave} variant="contained" disabled={!name.trim() || !instructions.trim()}>
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}