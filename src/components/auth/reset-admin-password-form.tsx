"use client";

import { useEffect, useState, type FormEvent } from "react";
import AppLink from "@/components/app-link";
import { apiRequest } from "@/lib/api/api-client";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

interface ResetAdminPasswordFormProps {
  readonly token: string;
}

/** Redeem a one-time reset token and ask the user to sign in again. */
export default function ResetAdminPasswordForm({ token }: ResetAdminPasswordFormProps) {
  // Remove the one-time token from the visible URL/history after Next.js has
  // supplied it as a component prop. The token is kept only in component memory.
  useEffect(() => {
    window.history.replaceState(null, "", "/reset-password");
  }, []);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const passwordBytes = new TextEncoder().encode(newPassword).length;
  const passwordValid = newPassword.length >= 12 && passwordBytes <= 72;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setErrorMessage(null);

    if (!token) {
      setErrorMessage("This password-reset link is missing its token. Request a new link.");
      return;
    }
    if (!passwordValid) {
      setErrorMessage("Use at least 12 characters and no more than 72 UTF-8 bytes.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage("The password confirmation does not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      await apiRequest<{ readonly passwordUpdated: boolean }>(
        "/auth/admin/password/reset",
        {
          method: "POST",
          body: JSON.stringify({ token, newPassword }),
        },
        { authenticated: false },
      );
      setSubmitted(true);
      setNewPassword("");
      setConfirmPassword("");
    } catch (error: unknown) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to reset your password. Request a new link.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card variant="outlined" sx={{ borderRadius: 3 }}>
      <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
        <Stack sx={{ gap: 3 }}>
          <Box>
            <Typography component="h1" variant="h4" sx={{ fontWeight: 700 }}>
              Choose a new password
            </Typography>
            <Typography sx={{ color: "text.secondary", mt: 1 }}>
              Use a unique password with at least 12 characters. For this bcrypt-based API, keep it within 72 UTF-8 bytes.
            </Typography>
          </Box>

          {submitted ? (
            <Stack sx={{ gap: 2 }}>
              <Alert severity="success" role="status">
                Your password has been reset. Existing Admin sessions have been signed out. Sign in using your new password.
              </Alert>
              <Button component={AppLink} href="/login" variant="contained" sx={{ minHeight: 44 }}>
                Go to Admin sign in
              </Button>
            </Stack>
          ) : (
            <>
              {!token && <Alert severity="error" role="alert">This reset link is missing its token. Request a new link.</Alert>}
              {errorMessage && <Alert severity="error" role="alert">{errorMessage}</Alert>}
              <Box component="form" onSubmit={(event) => { void handleSubmit(event); }}>
                <Stack sx={{ gap: 2.5 }}>
                  <TextField
                    id="admin-new-password"
                    name="newPassword"
                    label="New password"
                    type="password"
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                    required
                    fullWidth
                    disabled={isSubmitting || !token}
                    slotProps={{ htmlInput: { minLength: 12, maxLength: 72 } }}
                  />
                  <TextField
                    id="admin-confirm-password"
                    name="confirmPassword"
                    label="Confirm new password"
                    type="password"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    required
                    fullWidth
                    disabled={isSubmitting || !token}
                  />
                  <Button
                    type="submit"
                    variant="contained"
                    fullWidth
                    disabled={isSubmitting || !token || !newPassword || !confirmPassword}
                    aria-busy={isSubmitting}
                    sx={{ minHeight: 44 }}
                  >
                    {isSubmitting
                      ? <CircularProgress size={22} color="inherit" aria-label="Updating password" />
                      : "Reset password"}
                  </Button>
                </Stack>
              </Box>
            </>
          )}

          {!submitted && (
            <Box sx={{ display: "flex", justifyContent: "center" }}>
              <Button component={AppLink} href="/login" variant="text">
                Back to Admin sign in
              </Button>
            </Box>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}
