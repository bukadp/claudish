// src/App.tsx
import { useEffect, useState } from "react";
import { Box, CircularProgress, Alert, Typography } from "@mui/material";
import { initializeDatabase, configService } from "./services/storage";
import { ChatContainer } from "./components/chat/ChatContainer";

// Load test utilities in development mode
if (import.meta.env.DEV) {
  import("./services/storage/testUtils");
  import("./services/api/testUtils");
}

function App() {
  const [isInitializing, setIsInitializing] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function initialize() {
      try {
        // Initialize database
        await initializeDatabase();
        
        // Initialize default config values
        await configService.initializeDefaults();
        
        setIsInitializing(false);
      } catch (err) {
        console.error("Initialization error:", err);
        setError(err instanceof Error ? err.message : "Failed to initialize");
        setIsInitializing(false);
      }
    }

    initialize();
  }, []);

  if (isInitializing) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          gap: 2,
        }}
      >
        <CircularProgress size={60} />
        <Typography variant="h6">
          Initializing...
        </Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          p: 3,
        }}
      >
        <Alert severity="error" sx={{ maxWidth: 600 }}>
          <Typography variant="h6" gutterBottom>
            Initialization Error
          </Typography>
          {error}
        </Alert>
      </Box>
    );
  }

  return <ChatContainer />;
}

export default App;