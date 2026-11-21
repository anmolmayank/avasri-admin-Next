"use client";

import { useState } from "react";
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import ContentCopyOutlinedIcon from "@mui/icons-material/ContentCopyOutlined";
import type { ActivationCredential, AdminOwner } from "@/lib/admin/admin-api";

interface CredentialDialogProps {
  readonly open: boolean;
  readonly owner: AdminOwner | null;
  readonly credential: ActivationCredential | null;
  readonly onClose: () => void;
}

export default function CredentialDialog({ open, owner, credential, onClose }: CredentialDialogProps) {
  const [copyMessage, setCopyMessage] = useState<string | null>(null);

  const handleCopy = async (): Promise<void> => {
    if (!credential?.temporaryPassword) return;
    try {
      await navigator.clipboard.writeText(credential.temporaryPassword);
      setCopyMessage("Temporary password copied.");
    } catch {
      setCopyMessage("Clipboard access is unavailable. Select and copy the password manually.");
    }
  };

  const handleClose = (): void => {
    setCopyMessage(null);
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm" aria-labelledby="credential-dialog-title">
      <DialogTitle id="credential-dialog-title">Temporary Owner credential</DialogTitle>
      <DialogContent>
        <Stack sx={{ gap: 2, pt: 1 }}>
          <Alert severity="warning">
            This password is shown only in this response. Copy it now and share it with the Owner through a secure channel. Do not save it in tickets or logs.
          </Alert>
          <Typography variant="body2" color="text.secondary">
            {owner?.name} · {owner?.email}
          </Typography>
          <TextField
            label="One-time temporary password"
            value={credential?.temporaryPassword ?? ""}
            fullWidth
            slotProps={{
              htmlInput: { readOnly: true, "aria-label": "Temporary Owner password" },
              input: {
                endAdornment: (
                  <Tooltip title="Copy temporary password">
                    <IconButton onClick={() => { void handleCopy(); }} aria-label="Copy temporary password" edge="end">
                      <ContentCopyOutlinedIcon />
                    </IconButton>
                  </Tooltip>
                ),
              },
            }}
          />
          {copyMessage && <Alert severity="info" role="status">{copyMessage}</Alert>}
          <Typography variant="caption" color="text.secondary">
            Expires: {credential?.expiresAt ? new Date(credential.expiresAt).toLocaleString() : "—"}
          </Typography>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={handleClose} variant="contained">I have saved it securely</Button>
      </DialogActions>
    </Dialog>
  );
}
