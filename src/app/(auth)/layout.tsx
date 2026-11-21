import { Box, Container } from "@mui/material";
import type { ReactNode } from "react";

interface AuthLayoutProps {
  readonly children: ReactNode;
}

/** Centered layout for public authentication and account-access routes. */
export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <Box component="main" sx={{ minHeight: "100vh", display: "grid", alignItems: "center", py: 4 }}>
      <Container maxWidth="sm">{children}</Container>
    </Box>
  );
}
