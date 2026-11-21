"use client";

import { createTheme } from "@mui/material/styles";

/**
 * Central design tokens for Avasri Admin.
 * The primary and text colors are chosen to provide strong contrast on the
 * application's light surfaces. Always re-check contrast when adding colors.
 */
export const avasriTheme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#285C49",
      dark: "#194332",
      light: "#E7EEE5",
      contrastText: "#FFFFFF",
    },
    secondary: {
      main: "#53665A",
      contrastText: "#FFFFFF",
    },
    background: {
      default: "#F4F7F2",
      paper: "#FFFFFF",
    },
    text: {
      primary: "#1E2D25",
      secondary: "#53665A",
    },
    divider: "#D5DFD7",
    success: {
      main: "#245B3D",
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
    fontFamily: 'Arial, "Helvetica Neue", sans-serif',
    h1: { fontSize: "2rem", fontWeight: 700, lineHeight: 1.25 },
    h2: { fontSize: "1.75rem", fontWeight: 700, lineHeight: 1.3 },
    h3: { fontSize: "1.5rem", fontWeight: 700, lineHeight: 1.35 },
    h4: { fontSize: "1.375rem", fontWeight: 700, lineHeight: 1.4 },
    button: { textTransform: "none", fontWeight: 600 },
  },
  components: {
    MuiButtonBase: {
      styleOverrides: {
        root: {
          "&.Mui-focusVisible": {
            outline: "3px solid #005FCC",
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
            backgroundColor: "#E7EEE5",
            color: "#194332",
          },
          "&.Mui-selected:hover": {
            backgroundColor: "#DCE8DD",
          },
          "&.Mui-focusVisible": {
            outline: "3px solid #005FCC",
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
            outline: "3px solid #005FCC",
            outlineOffset: 2,
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          minHeight: 44,
          "&.Mui-focusVisible": {
            outline: "3px solid #005FCC",
            outlineOffset: 2,
          },
        },
      },
    },
  },
});
