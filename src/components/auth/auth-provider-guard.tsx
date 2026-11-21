"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Alert, Box, Button, CircularProgress, Stack, Typography } from "@mui/material";
import { useAuth } from "@/lib/auth/auth-context";
import { isPlatformAdmin } from "@/lib/auth/auth.types";

interface AuthProviderGuardProps {
  readonly children: ReactNode;
}

/** Client-side navigation guard; backend middleware independently enforces every Admin API request. */
export default function AuthProviderGuard({ children }: AuthProviderGuardProps) {
  const router = useRouter();
  const [retryError, setRetryError] = useState<string | null>(null);
  const { status, user, errorMessage, refreshCurrentUser } = useAuth();

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/login");
    if (status === "forbidden") router.replace("/access-denied");
    if (status === "authenticated" && !isPlatformAdmin(user)) router.replace("/access-denied");
  }, [router, status, user]);

  const handleRetry = async (): Promise<void> => {
    setRetryError(null);
    try {
      await refreshCurrentUser();
    } catch (error: unknown) {
      setRetryError(error instanceof Error ? error.message : "Session verification failed.");
    }
  };

  if (status === "error") {
    return (
      <Box sx={{ maxWidth: 560, mx: "auto", p: 3 }}>
        <Alert severity="error" role="alert">{errorMessage ?? "Unable to verify your Admin session."}</Alert>
        {retryError && <Alert severity="error" role="alert" sx={{ mt: 2 }}>{retryError}</Alert>}
        <Button sx={{ mt: 2 }} onClick={() => { void handleRetry(); }}>Retry session verification</Button>
      </Box>
    );
  }

  if (status !== "authenticated" || !isPlatformAdmin(user)) {
    return (
      <Box
        role="status"
        aria-live="polite"
        aria-label="Checking administrator access"
        sx={{ minHeight: "60vh", display: "grid", placeItems: "center" }}
      >
        <Stack sx={{ gap: 2, alignItems: "center" }}>
          <CircularProgress aria-label="Loading" />
          <Typography sx={{ color: "text.secondary" }}>Verifying platform administrator access…</Typography>
        </Stack>
      </Box>
    );
  }

  return children;
}
