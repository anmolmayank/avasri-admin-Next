"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import ArrowBackOutlinedIcon from "@mui/icons-material/ArrowBackOutlined";
import VpnKeyOutlinedIcon from "@mui/icons-material/VpnKeyOutlined";
import AppLink from "@/components/app-link";
import AdminPageHeading from "@/components/admin/admin-page-heading";
import CredentialDialog from "@/components/admin/credential-dialog";
import StatusChip from "@/components/admin/status-chip";
import { getAdminOwner, reissueOwnerCredential, type ActivationCredential, type AdminOwner, type OwnerDetailsResult } from "@/lib/admin/admin-api";
import { ApiClientError } from "@/lib/api/api-client";

interface OwnerDetailPageProps {
  readonly ownerId: string;
}

export default function OwnerDetailPage({ ownerId }: OwnerDetailPageProps) {
  const [details, setDetails] = useState<OwnerDetailsResult | null>(null);
  const [loadedOwnerId, setLoadedOwnerId] = useState<string | null>(null);
  const isLoading = loadedOwnerId !== ownerId;
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [credentialOpen, setCredentialOpen] = useState(false);
  const [credentialOwner, setCredentialOwner] = useState<AdminOwner | null>(null);
  const [credential, setCredential] = useState<ActivationCredential | null>(null);

  const loadDetails = useCallback((isCurrent: () => boolean = () => true): Promise<void> => {
    return Promise.resolve()
      .then(() => getAdminOwner(ownerId))
      .then((result) => {
        if (!isCurrent()) return;
        setErrorMessage(null);
        setDetails(result);
      })
      .catch((error: unknown) => {
        if (!isCurrent()) return;
        const message = error instanceof ApiClientError
          ? error.status === 404
            ? "The Owner was not found in the platform Owner directory."
            : error.message
          : error instanceof Error ? error.message : "Unable to load Owner details.";
        setErrorMessage(message);
        setDetails(null);
      })
      .finally(() => {
        if (isCurrent()) setLoadedOwnerId(ownerId);
      });
  }, [ownerId]);

  useEffect(() => {
    let isCurrent = true;
    void Promise.resolve().then(() => {
      if (isCurrent) return loadDetails(() => isCurrent);
      return undefined;
    });
    return () => { isCurrent = false; };
  }, [loadDetails]);

  const handleReissue = async (owner: AdminOwner): Promise<void> => {
    try {
      const response = await reissueOwnerCredential(owner.id);
      setCredentialOwner(response.data.owner);
      setCredential(response.data.activation);
      setCredentialOpen(true);
      setLoadedOwnerId(null);
      await loadDetails();
    } catch (error: unknown) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to reissue the activation credential.");
    }
  };

  if (isLoading) {
    return <Box sx={{ py: 10, display: "grid", placeItems: "center" }}><CircularProgress aria-label="Loading Owner details" /></Box>;
  }

  if (!details) {
    return (
      <Stack sx={{ gap: 2 }}>
        <AdminPageHeading title="Owner details" description="Review Owner account and property assignments." />
        {errorMessage && <Alert severity="error" role="alert">{errorMessage}</Alert>}
        <Button component={AppLink} href="/owners" startIcon={<ArrowBackOutlinedIcon />} sx={{ alignSelf: "flex-start" }}>Back to Owners</Button>
      </Stack>
    );
  }

  return (
    <Stack sx={{ gap: 3 }}>
      <AdminPageHeading
        title={details.owner.name}
        description={details.owner.email}
        action={(
          <Stack direction="row" sx={{ gap: 1, flexWrap: "wrap" }}>
            {details.owner.accountStatus === "pending" && details.onboardingStatus === "pending_activation" && (
              <Button startIcon={<VpnKeyOutlinedIcon />} variant="contained" onClick={() => { void handleReissue(details.owner); }}>
                Reissue credential
              </Button>
            )}
            <Button component={AppLink} href="/owners" startIcon={<ArrowBackOutlinedIcon />} color="inherit">Back to Owners</Button>
          </Stack>
        )}
      />
      {errorMessage && <Alert severity="error" role="alert">{errorMessage}</Alert>}
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(3, minmax(0, 1fr))" }, gap: 2 }}>
        <Card variant="outlined"><CardContent><Stack sx={{ gap: 1 }}><Typography color="text.secondary" variant="body2">Account status</Typography><StatusChip status={details.owner.accountStatus} /></Stack></CardContent></Card>
        <Card variant="outlined"><CardContent><Stack sx={{ gap: 1 }}><Typography color="text.secondary" variant="body2">Owner onboarding</Typography><StatusChip status={details.onboardingStatus} /></Stack></CardContent></Card>
        <Card variant="outlined"><CardContent><Stack sx={{ gap: 1 }}><Typography color="text.secondary" variant="body2">Assigned properties</Typography><Typography variant="h4">{details.properties.length}</Typography></Stack></CardContent></Card>
      </Box>
      <Card variant="outlined">
        <CardContent>
          <Stack sx={{ gap: 2 }}>
            <Typography variant="h6" component="h2">Property assignments</Typography>
            {details.properties.length === 0 ? (
              <Typography color="text.secondary">No property memberships are assigned to this Owner yet.</Typography>
            ) : (
              <Table>
                <TableHead><TableRow><TableCell>Property</TableCell><TableCell>Address</TableCell><TableCell>Membership</TableCell><TableCell>Assigned</TableCell></TableRow></TableHead>
                <TableBody>
                  {details.properties.map((membership) => (
                    <TableRow key={membership.membershipId}>
                      <TableCell>{membership.property?.name ?? "Property unavailable"}</TableCell>
                      <TableCell>{membership.property?.address || "—"}</TableCell>
                      <TableCell><StatusChip status={membership.status} /></TableCell>
                      <TableCell>{membership.createdAt ? new Date(membership.createdAt).toLocaleDateString() : "—"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </Stack>
        </CardContent>
      </Card>
      <CredentialDialog
        open={credentialOpen}
        owner={credentialOwner}
        credential={credential}
        onClose={() => { setCredentialOpen(false); setCredential(null); setCredentialOwner(null); }}
      />
    </Stack>
  );
}
