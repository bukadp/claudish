// src/theme.ts
import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#2D2D2D", // Dark gray - Claude-like
      light: "#4A4A4A",
      dark: "#1A1A1A",
    },
    secondary: {
      main: "#D97706", // Amber accent - Claude's brand color
      light: "#F59E0B",
      dark: "#B45309",
    },
    background: {
      default: "#FFFFFF",
      paper: "#F7F7F8", // Light gray background - Claude-like
    },
    text: {
      primary: "#2D2D2D",
      secondary: "#6B7280",
    },
    divider: "#E5E7EB",
  },
  typography: {
    fontFamily: [
      "-apple-system",
      "BlinkMacSystemFont",
      '"Segoe UI"',
      "Roboto",
      '"Helvetica Neue"',
      "Arial",
      "sans-serif",
    ].join(","),
    h1: {
      fontWeight: 600,
    },
    h2: {
      fontWeight: 600,
    },
    h3: {
      fontWeight: 600,
    },
    h6: {
      fontWeight: 600,
    },
    button: {
      textTransform: "none",
      fontWeight: 500,
    },
  },
  shape: {
    borderRadius: 6,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          boxShadow: "none",
          "&:hover": {
            boxShadow: "none",
          },
        },
        contained: {
          backgroundColor: "#2D2D2D",
          color: "#FFFFFF",
          "&:hover": {
            backgroundColor: "#1A1A1A",
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          "&.Mui-selected": {
            backgroundColor: "#F3F4F6",
            "&:hover": {
              backgroundColor: "#E5E7EB",
            },
          },
        },
      },
    },
  },
});

export default theme;