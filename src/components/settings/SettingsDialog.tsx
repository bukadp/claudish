// src/components/settings/SettingsDialog.tsx
import { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Box,
  Typography,
  Tabs,
  Tab,
  Slider,
  Alert,
} from "@mui/material";
import { useConfig } from "../../hooks";
import { ProjectInstructionsTab } from "./ProjectInstructionsTab";

interface SettingsDialogProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Settings dialog with multiple tabs
 */
export function SettingsDialog({ open, onClose }: SettingsDialogProps) {
  const [activeTab, setActiveTab] = useState(0);
  const { config, updateConfig, resetConfig } = useConfig();

  // Derive initial values directly from config (no effect needed)
  const initialValues = config ? {
    apiKey: config.apiKey || "",
    model: config.model,
    maxTokens: config.maxTokens,
    temperature: config.temperature,
    maxContextTokens: config.maxContextTokens,
  } : {
    apiKey: "",
    model: "",
    maxTokens: 8192,
    temperature: 1.0,
    maxContextTokens: 200000,
  };

  // Local state for form values - reset when dialog opens
  const [formValues, setFormValues] = useState(initialValues);

  // Reset form when config changes and dialog is open
  if (open && config && formValues.model !== config.model) {
    // This is safe because it only happens when dialog opens with new config
    setFormValues(initialValues);
  }

  const handleSave = async () => {
    await updateConfig(formValues);
    onClose();
  };

  const handleReset = async () => {
    if (confirm("Reset all settings to defaults?")) {
      await resetConfig();
      onClose();
    }
  };

  if (!config) return null;

  return (
    <Dialog 
      open={open} 
      onClose={onClose} 
      maxWidth="md" 
      fullWidth
    >
      <DialogTitle>Settings</DialogTitle>

      <Tabs value={activeTab} onChange={(_, v) => setActiveTab(v)} sx={{ px: 3 }}>
        <Tab label="General" />
        <Tab label="Model" />
        <Tab label="Instructions" />
      </Tabs>

      <DialogContent>
        {/* General Tab */}
        {activeTab === 0 && (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 3, pt: 2 }}>
            <Alert severity="info">
              Configure your Claude API key and endpoint. Get your API key from{" "}
              <a href="https://console.anthropic.com" target="_blank" rel="noopener">
                console.anthropic.com
              </a>
            </Alert>

            <TextField
              label="API Key"
              type="password"
              value={formValues.apiKey}
              onChange={(e) => setFormValues({ ...formValues, apiKey: e.target.value })}
              placeholder="sk-ant-api03-xxxxx"
              fullWidth
              helperText="Your Claude API key (stored locally)"
            />

            <TextField
              label="API Endpoint"
              value={config.apiEndpoint}
              disabled
              fullWidth
              helperText="Default Claude API endpoint"
            />
          </Box>
        )}

        {/* Model Tab */}
        {activeTab === 1 && (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 3, pt: 2 }}>
            <FormControl fullWidth>
              <InputLabel>Model</InputLabel>
              <Select
                value={formValues.model}
                onChange={(e) => setFormValues({ ...formValues, model: e.target.value })}
                label="Model"
              >
                <MenuItem value="claude-sonnet-4.5-20250514">Claude Sonnet 4.5</MenuItem>
                <MenuItem value="claude-opus-4-20250514">Claude Opus 4</MenuItem>
                <MenuItem value="claude-haiku-4-20250514">Claude Haiku 4</MenuItem>
              </Select>
            </FormControl>

            <Box>
              <Typography gutterBottom>
                Max Response Tokens: {formValues.maxTokens}
              </Typography>
              <Slider
                value={formValues.maxTokens}
                onChange={(_, v) => setFormValues({ ...formValues, maxTokens: v as number })}
                min={1024}
                max={16384}
                step={1024}
                marks={[
                  { value: 1024, label: "1K" },
                  { value: 4096, label: "4K" },
                  { value: 8192, label: "8K" },
                  { value: 16384, label: "16K" },
                ]}
              />
              <Typography variant="caption" color="text.secondary">
                Maximum tokens Claude can generate per response
              </Typography>
            </Box>

            <Box>
              <Typography gutterBottom>
                Temperature: {formValues.temperature.toFixed(1)}
              </Typography>
              <Slider
                value={formValues.temperature}
                onChange={(_, v) => setFormValues({ ...formValues, temperature: v as number })}
                min={0}
                max={1}
                step={0.1}
                marks={[
                  { value: 0, label: "0" },
                  { value: 0.5, label: "0.5" },
                  { value: 1, label: "1" },
                ]}
              />
              <Typography variant="caption" color="text.secondary">
                Controls randomness: 0 = deterministic, 1 = creative
              </Typography>
            </Box>

            <Box>
              <Typography gutterBottom>
                Max Context Tokens: {formValues.maxContextTokens.toLocaleString()}
              </Typography>
              <Slider
                value={formValues.maxContextTokens}
                onChange={(_, v) => setFormValues({ ...formValues, maxContextTokens: v as number })}
                min={10000}
                max={200000}
                step={10000}
                marks={[
                  { value: 50000, label: "50K" },
                  { value: 100000, label: "100K" },
                  { value: 200000, label: "200K" },
                ]}
              />
              <Typography variant="caption" color="text.secondary">
                Maximum tokens from conversation history to include
              </Typography>
            </Box>
          </Box>
        )}

        {/* Instructions Tab */}
        {activeTab === 2 && <ProjectInstructionsTab />}
      </DialogContent>

      <DialogActions>
        <Button onClick={handleReset} color="error">
          Reset to Defaults
        </Button>
        <Box sx={{ flex: 1 }} />
        <Button onClick={onClose}>Cancel</Button>
        <Button onClick={handleSave} variant="contained">
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
}