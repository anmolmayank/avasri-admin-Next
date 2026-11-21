"use client";

import { useState, type FormEvent } from "react";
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

/** Collect an email address without revealing whether it belongs to an Admin account. */
export default function ForgotAdminPasswordForm() {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      await apiRequest<{ readonly message: string }>(
        "/auth/admin/password/forgot",
        {
          method: "POST",
          body: JSON.stringify({ email: email.trim() }),
        },
        { authenticated: false },
      );
      setSubmitted(true);
    } catch (error: unknown) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to process your request. Please try again.");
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
              Reset Admin password
            </Typography>
            <Typography sx={{ color: "text.secondary", mt: 1 }}>
              Enter the email address associated with your platform administrator account.
            </Typography>
          </Box>

          {submitted ? (
            <Alert severity="success" role="status">
              If an active Admin account matches that email, a password-reset link will be sent. Check your inbox and spam folder.
            </Alert>
          ) : (
            <>
              {errorMessage && <Alert severity="error" role="alert">{errorMessage}</Alert>}
              <Box component="form" onSubmit={(event) => { void handleSubmit(event); }}>
                <Stack sx={{ gap: 2.5 }}>
                  <TextField
                    id="forgot-admin-email"
                    name="email"
                    label="Email address"
                    type="email"
                    autoComplete="username"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                    fullWidth
                    disabled={isSubmitting}
                  />
                  <Button
                    type="submit"
                    variant="contained"
                    fullWidth
                    disabled={isSubmitting || !email.trim()}
                    aria-busy={isSubmitting}
                    sx={{ minHeight: 44 }}
                  >
                    {isSubmitting
                      ? <CircularProgress size={22} color="inherit" aria-label="Submitting request" />
                      : "Send reset link"}
                  </Button>
                </Stack>
              </Box>
            </>
          )}

          <Box sx={{ display: "flex", justifyContent: "center" }}>
            <Button component={AppLink} href="/login" variant="text">
              Back to Admin sign in
            </Button>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}
