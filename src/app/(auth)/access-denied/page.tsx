"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, Card, CardContent, Stack, Typography } from "@mui/material";
import { useAuth } from "@/lib/auth/auth-context";

/** Explain that Owner and Tenant property roles are not global Admin privileges. */
export default function AccessDeniedPage() {
  const router = useRouter();
  const { status, logout, errorMessage } = useAuth();

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/login");
  }, [router, status]);

  if (status === "loading" || status === "unauthenticated") return null;

  return (
    <Card variant="outlined" sx={{ borderRadius: 3 }}>
      <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
        <Stack sx={{ gap: 2 }}>
          <Typography component="h1" variant="h4" sx={{ fontWeight: 700 }}>
            Admin access unavailable
          </Typography>
          <Alert severity="warning" role="alert">
            {errorMessage ?? "This application is restricted to active platform administrators. Owner and Tenant property memberships do not grant Admin access."}
          </Alert>
          <Button
            variant="contained"
            onClick={() => {
              logout();
              router.replace("/login");
            }}
          >
            Return to Admin sign in
          </Button>
        </Stack>
      </CardContent>
    </Card>
  );
}
