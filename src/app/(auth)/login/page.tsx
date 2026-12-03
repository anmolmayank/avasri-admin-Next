"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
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
import AppLink from "@/components/app-link";
import AvasriBrand from "@/components/brand/avasri-brand";
import { useAuth } from "@/lib/auth/auth-context";

/** Sign-in page for global platform administrators only. */
export default function LoginPage() {
  const router = useRouter();
  const { status, login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (status === "authenticated") router.replace("/dashboard");
    if (status === "forbidden") router.replace("/access-denied");
  }, [router, status]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      await login({ email: email.trim(), password });
      router.replace("/dashboard");
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to sign in. Check your credentials and Admin access.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (status === "loading" || status === "authenticated") return null;

  return (
    <Card
      variant="outlined"
      sx={{
        borderRadius: 4,
        borderColor: "divider",
        boxShadow: "0 18px 55px rgba(14, 59, 46, 0.09)",
      }}
    >
      <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
        <Stack sx={{ gap: 3 }}>
          <Stack sx={{ gap: 1, alignItems: "center", textAlign: "center" }}>
            <AvasriBrand size={54} />
            <Typography component="h1" variant="h5" sx={{ fontWeight: 700, color: "text.primary" }}>
              Platform Administration
            </Typography>
            <Typography sx={{ color: "text.secondary" }}>
              Sign in with your platform administrator account.
            </Typography>
          </Stack>

          <Alert severity="info">
            This sign-in is restricted to active platform administrators. Invited Owners can {" "}
            <AppLink href="/activate-account">activate their account here</AppLink> and then sign in through the Avasri Owner application. Tenant accounts use the existing Avasri application.
          </Alert>

          {errorMessage && <Alert severity="error" role="alert">{errorMessage}</Alert>}

          <Box component="form" onSubmit={(event) => { void handleSubmit(event); }}>
            <Stack sx={{ gap: 2.5 }}>
              <TextField
                id="admin-email"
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
              <TextField
                id="admin-password"
                name="password"
                label="Password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                fullWidth
                disabled={isSubmitting}
                slotProps={{ htmlInput: { maxLength: 72 } }}
              />
              <Button
                type="submit"
                variant="contained"
                fullWidth
                disabled={isSubmitting || !email.trim() || !password}
                aria-busy={isSubmitting}
                sx={{ minHeight: 44 }}
              >
                {isSubmitting
                  ? <CircularProgress size={22} color="inherit" aria-label="Signing in" />
                  : "Sign in"}
              </Button>
            </Stack>
          </Box>

          <Box sx={{ display: "flex", justifyContent: "center" }}>
            <Button component={AppLink} href="/forgot-password" variant="text" size="medium">
              Forgot password?
            </Button>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}
