"use client";

import { useState, type FormEvent } from "react";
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
import { apiRequest, ApiClientError } from "@/lib/api/api-client";

interface OwnerActivationRequest {
  readonly email: string;
  readonly temporaryPassword: string;
  readonly newPassword: string;
}

interface OwnerActivationResult {
  readonly activated: true;
  readonly signInRequired: true;
}

type ActivationField = keyof OwnerActivationRequest | "confirmPassword";
type FieldErrors = Partial<Record<ActivationField, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Validate the same password constraints enforced by the API before sending credentials. */
function validateActivation(values: {
  readonly email: string;
  readonly temporaryPassword: string;
  readonly newPassword: string;
  readonly confirmPassword: string;
}): FieldErrors {
  const errors: FieldErrors = {};
  const email = values.email.trim();

  if (!email) errors.email = "Enter your registered email address.";
  else if (!EMAIL_PATTERN.test(email)) errors.email = "Enter a valid email address.";

  if (!values.temporaryPassword) {
    errors.temporaryPassword = "Enter the temporary password shared by your administrator.";
  } else if (values.temporaryPassword.length > 128) {
    errors.temporaryPassword = "The temporary password is invalid.";
  }

  if (values.newPassword.length < 12) {
    errors.newPassword = "Your new password must contain at least 12 characters.";
  } else if (new TextEncoder().encode(values.newPassword).byteLength > 72) {
    errors.newPassword = "Your new password must not exceed 72 UTF-8 bytes.";
  }

  if (values.newPassword && values.newPassword === values.temporaryPassword) {
    errors.newPassword = "Your permanent password must be different from the temporary password.";
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = "Confirm your new password.";
  } else if (values.confirmPassword !== values.newPassword) {
    errors.confirmPassword = "The passwords do not match.";
  }

  return errors;
}

/** Public Owner activation form. It never establishes an Admin or Owner browser session. */
export default function OwnerActivationForm() {
  const [email, setEmail] = useState("");
  const [temporaryPassword, setTemporaryPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [requestError, setRequestError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  const clearFieldError = (field: ActivationField): void => {
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
  };

  const clearPasswordValues = (): void => {
    setTemporaryPassword("");
    setNewPassword("");
    setConfirmPassword("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setRequestError(null);

    const validationErrors = validateActivation({
      email,
      temporaryPassword,
      newPassword,
      confirmPassword,
    });
    setFieldErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      const request: OwnerActivationRequest = {
        email: email.trim().toLowerCase(),
        // Temporary passwords are opaque: never trim or otherwise transform them.
        temporaryPassword,
        newPassword,
      };

      const response = await apiRequest<OwnerActivationResult>(
        "/auth/owner/activate",
        {
          method: "POST",
          body: JSON.stringify(request),
        },
        // This is a public invitation flow, not the Admin-authenticated API.
        { authenticated: false },
      );

      if (response.data?.activated !== true || response.data.signInRequired !== true) {
        throw new Error("The API returned an unexpected activation response. Contact your administrator.");
      }

      clearPasswordValues();
      setFieldErrors({});
      setIsCompleted(true);
    } catch (error: unknown) {
      const message = error instanceof ApiClientError
        ? error.message
        : error instanceof Error
          ? error.message
          : "Unable to activate this account. Contact your administrator.";
      setRequestError(message);
      // Do not leave one-time credentials in the form after a failed attempt.
      clearPasswordValues();
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isCompleted) {
    const ownerAppUrl = process.env.NEXT_PUBLIC_OWNER_APP_URL?.trim();
    const canOpenOwnerApp = (() => {
      if (!ownerAppUrl) return false;
      try {
        const parsedUrl = new URL(ownerAppUrl);
        return parsedUrl.protocol === "https:" ||
          (parsedUrl.protocol === "http:" && ["localhost", "127.0.0.1"].includes(parsedUrl.hostname));
      } catch {
        return false;
      }
    })();

    return (
      <Card variant="outlined" sx={{ borderRadius: 3 }}>
        <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
          <Stack sx={{ gap: 2.5 }}>
            <Alert severity="success" role="status">
              Your Owner account has been activated successfully.
            </Alert>
            <Typography>
              Sign in to the Avasri Owner application using your registered email address and new permanent password.
              This Admin portal is reserved for platform administrators.
            </Typography>
            {canOpenOwnerApp ? (
              <Button
                component={AppLink}
                href={ownerAppUrl!}
                variant="contained"
                fullWidth
              >
                Continue to Avasri Owner sign in
              </Button>
            ) : (
              <Typography variant="body2" color="text.secondary">
                Open the Avasri Owner application to sign in. Contact your administrator if you do not have its address.
              </Typography>
            )}
          </Stack>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card variant="outlined" sx={{ borderRadius: 3 }}>
      <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
        <Stack sx={{ gap: 3 }}>
          <Box sx={{ textAlign: "center" }}>
            <Typography component="h1" variant="h4" sx={{ fontWeight: 700 }}>
              Activate your Owner account
            </Typography>
            <Typography color="text.secondary" sx={{ mt: 1, lineHeight: 1.7 }}>
              Use the temporary password shared by your Avasri administrator to set a permanent password.
            </Typography>
          </Box>

          {requestError && <Alert severity="error" role="alert">{requestError}</Alert>}

          <Box component="form" onSubmit={(event) => { void handleSubmit(event); }} noValidate>
            <Stack sx={{ gap: 2.25 }}>
              <TextField
                id="owner-activation-email"
                name="email"
                label="Email address"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  clearFieldError("email");
                }}
                error={Boolean(fieldErrors.email)}
                helperText={fieldErrors.email}
                required
                fullWidth
                disabled={isSubmitting}
              />
              <TextField
                id="owner-temporary-password"
                name="temporaryPassword"
                label="Temporary password"
                type="password"
                autoComplete="current-password"
                value={temporaryPassword}
                onChange={(event) => {
                  setTemporaryPassword(event.target.value);
                  clearFieldError("temporaryPassword");
                }}
                error={Boolean(fieldErrors.temporaryPassword)}
                helperText={fieldErrors.temporaryPassword ?? "Enter the one-time credential supplied by your administrator."}
                required
                fullWidth
                disabled={isSubmitting}
                slotProps={{ htmlInput: { maxLength: 128 } }}
              />
              <TextField
                id="owner-new-password"
                name="newPassword"
                label="New permanent password"
                type="password"
                autoComplete="new-password"
                value={newPassword}
                onChange={(event) => {
                  setNewPassword(event.target.value);
                  clearFieldError("newPassword");
                }}
                error={Boolean(fieldErrors.newPassword)}
                helperText={fieldErrors.newPassword ?? "At least 12 characters and no more than 72 UTF-8 bytes."}
                required
                fullWidth
                disabled={isSubmitting}
              />
              <TextField
                id="owner-confirm-password"
                name="confirmPassword"
                label="Confirm new password"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) => {
                  setConfirmPassword(event.target.value);
                  clearFieldError("confirmPassword");
                }}
                error={Boolean(fieldErrors.confirmPassword)}
                helperText={fieldErrors.confirmPassword}
                required
                fullWidth
                disabled={isSubmitting}
              />
              <Typography variant="caption" color="text.secondary">
                Your temporary credential expires after 24 hours and allows up to five incorrect attempts. Successful activation consumes it.
              </Typography>
              <Button
                type="submit"
                variant="contained"
                fullWidth
                disabled={isSubmitting}
                aria-busy={isSubmitting}
              >
                {isSubmitting
                  ? <CircularProgress size={22} color="inherit" aria-label="Activating account" />
                  : "Activate account"}
              </Button>
            </Stack>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}
