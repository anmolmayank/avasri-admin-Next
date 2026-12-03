"use client";

import { createTheme } from "@mui/material/styles";

/** Official Avasri brand system shared with the React application. */
export const avasriTheme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#0E3B2E",
      dark: "#082B21",
      light: "#1F7A4C",
      contrastText: "#FFFFFF",
    },
    secondary: {
      main: "#1F7A4C",
      light: "#A8D5A1",
      dark: "#145A38",
      contrastText: "#FFFFFF",
    },
    background: {
      default: "#F3F8F4",
      paper: "#FFFFFF",
    },
    text: {
      primary: "#17352B",
      secondary: "#59665F",
    },
    divider: "#DCE7DF",
    success: {
      main: "#1F7A4C",
      contrastText: "#FFFFFF",
    },
    warning: {
      main: "#7A4B00",
      contrastText: "#FFFFFF",
    },
    error: {
      main: "#A4262C",
      contrastText: "#FFFFFF",
    },
    info: {
      main: "#174F82",
      contrastText: "#FFFFFF",
    },
  },
  shape: {
    borderRadius: 12,
  },
  typography: {
    fontFamily: '"Inter", ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    h1: { fontSize: "2rem", fontWeight: 750, lineHeight: 1.25, letterSpacing: "-0.035em" },
    h2: { fontSize: "1.75rem", fontWeight: 700, lineHeight: 1.3, letterSpacing: "-0.025em" },
    h3: { fontSize: "1.5rem", fontWeight: 700, lineHeight: 1.35, letterSpacing: "-0.02em" },
    h4: { fontSize: "1.375rem", fontWeight: 700, lineHeight: 1.4 },
    button: { textTransform: "none", fontWeight: 600 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { backgroundColor: "#F3F8F4" },
      },
    },
    MuiButtonBase: {
      styleOverrides: {
        root: {
          "&.Mui-focusVisible": {
            outline: "3px solid #1F7A4C",
            outlineOffset: 2,
          },
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          minHeight: 44,
          "&.Mui-selected": {
            backgroundColor: "rgba(168, 213, 161, 0.18)",
            color: "#FFFFFF",
          },
          "&.Mui-selected:hover": {
            backgroundColor: "rgba(168, 213, 161, 0.26)",
          },
          "&.Mui-focusVisible": {
            outline: "3px solid #A8D5A1",
            outlineOffset: -3,
          },
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          minWidth: 44,
          minHeight: 44,
          "&.Mui-focusVisible": {
            outline: "3px solid #1F7A4C",
            outlineOffset: 2,
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          minHeight: 44,
          borderRadius: 10,
          "&.Mui-focusVisible": {
            outline: "3px solid #1F7A4C",
            outlineOffset: 2,
          },
        },
        containedPrimary: {
          boxShadow: "none",
          "&:hover": { boxShadow: "none", backgroundColor: "#1F7A4C" },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderColor: "#DCE7DF",
          boxShadow: "0 4px 18px rgba(14, 59, 46, 0.06)",
        },
      },
    },
  },
});
