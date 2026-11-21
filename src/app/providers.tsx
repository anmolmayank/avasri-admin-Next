"use client";

import type { ReactNode } from "react";
import { CssBaseline, ThemeProvider } from "@mui/material";
import { avasriTheme } from "@/theme/theme";
import { AuthProvider } from "@/lib/auth/auth-context";

interface AppProvidersProps {
  readonly children: ReactNode;
}

/** Shared client providers for theming and the browser authentication session. */
export default function AppProviders({ children }: AppProvidersProps) {
  return (
    <ThemeProvider theme={avasriTheme}>
      <CssBaseline />
      <AuthProvider>{children}</AuthProvider>
    </ThemeProvider>
  );
}
