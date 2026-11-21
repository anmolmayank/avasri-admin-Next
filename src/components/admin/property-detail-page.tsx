"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import ArrowBackOutlinedIcon from "@mui/icons-material/ArrowBackOutlined";
import AppLink from "@/components/app-link";
import AdminPageHeading from "@/components/admin/admin-page-heading";
import StatusChip from "@/components/admin/status-chip";
import { assignOwnerToProperty, getAdminProperty, listAdminOwners, type AdminOwner, type PropertyDetailsResult } from "@/lib/admin/admin-api";
import { ApiClientError } from "@/lib/api/api-client";

interface PropertyDetailPageProps {
  readonly propertyId: string;
}

export default function PropertyDetailPage({ propertyId }: PropertyDetailPageProps) {
  const [details, setDetails] = useState<PropertyDetailsResult | null>(null);
  const [owners, setOwners] = useState<readonly AdminOwner[]>([]);
  const [selectedOwnerId, setSelectedOwnerId] = useState("");
  const [loadedPropertyId, setLoadedPropertyId] = useState<string | null>(null);
  const isLoading = loadedPropertyId !== propertyId;
  const [isAssigning, setIsAssigning] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const loadDetails = useCallback((isCurrent: () => boolean = () => true): Promise<void> => {
    return Promise.resolve()
      .then(() => Promise.all([
        getAdminProperty(propertyId),
        listAdminOwners({ page: 1, limit: 100 }),
      ]))
      .then(([propertyResult, ownerResult]) => {
        if (!isCurrent()) return;
        setErrorMessage(null);
        setDetails(propertyResult);
        setOwners(ownerResult.items.map((item) => item.owner));
      })
      .catch((error: unknown) => {
        if (!isCurrent()) return;
        setErrorMessage(error instanceof ApiClientError ? error.message : error instanceof Error ? error.message : "Unable to load Property details.");
        setDetails(null);
      })
      .finally(() => {
        if (isCurrent()) setLoadedPropertyId(propertyId);
      });
  }, [propertyId]);

  useEffect(() => {
    let isCurrent = true;
    void Promise.resolve().then(() => {
      if (isCurrent) return loadDetails(() => isCurrent);
      return undefined;
    });
    return () => { isCurrent = false; };
  }, [loadDetails]);

  const handleAssignOwner = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    if (!selectedOwnerId) return;
    setIsAssigning(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      await assignOwnerToProperty(propertyId, selectedOwnerId);
      setSelectedOwnerId("");
      setSuccessMessage("Owner membership created successfully.");
      setLoadedPropertyId(null);
      await loadDetails();
    } catch (error: unknown) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to assign this Owner.");
    } finally {
      setIsAssigning(false);
    }
  };

  if (isLoading) return <Box sx={{ py: 10, display: "grid", placeItems: "center" }}><CircularProgress aria-label="Loading Property details" /></Box>;
  if (!details) {
    return (
      <Stack sx={{ gap: 2 }}>
        <AdminPageHeading title="Property details" description="Review the property and its Owner memberships." />
        {errorMessage && <Alert severity="error" role="alert">{errorMessage}</Alert>}
        <Button component={AppLink} href="/properties" startIcon={<ArrowBackOutlinedIcon />} sx={{ alignSelf: "flex-start" }}>Back to Properties</Button>
      </Stack>
    );
  }

  const assignedOwnerIds = new Set(details.owners.map((membership) => membership.user?._id).filter((id): id is string => Boolean(id)));
  const assignableOwners = owners.filter((owner) => !assignedOwnerIds.has(owner.id) && owner.accountStatus !== "disabled");

  return (
    <Stack sx={{ gap: 3 }}>
      <AdminPageHeading
        title={details.property.name}
        description={details.property.address || "No address has been provided."}
        action={<Button component={AppLink} href="/properties" startIcon={<ArrowBackOutlinedIcon />} color="inherit">Back to Properties</Button>}
      />
      {errorMessage && <Alert severity="error" role="alert">{errorMessage}</Alert>}
      {successMessage && <Alert severity="success" role="status">{successMessage}</Alert>}
      <Card variant="outlined">
        <CardContent>
          <Stack sx={{ gap: 2 }}>
            <Typography component="h2" variant="h6">Owner memberships</Typography>
            {details.owners.length === 0 ? (
              <Typography color="text.secondary">No Owner membership is currently assigned to this property.</Typography>
            ) : (
              <Table>
                <TableHead><TableRow><TableCell>Owner</TableCell><TableCell>Email</TableCell><TableCell>Account</TableCell><TableCell>Membership</TableCell></TableRow></TableHead>
                <TableBody>
                  {details.owners.map((membership) => (
                    <TableRow key={membership.membershipId}>
                      <TableCell>{membership.user?.name ?? "Account unavailable"}</TableCell>
                      <TableCell>{membership.user?.email ?? "—"}</TableCell>
                      <TableCell>{membership.user ? <StatusChip status={membership.user.accountStatus} /> : "—"}</TableCell>
                      <TableCell><StatusChip status={membership.status} /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </Stack>
        </CardContent>
      </Card>
      <Card variant="outlined">
        <CardContent>
          <Stack component="form" onSubmit={(event) => { void handleAssignOwner(event); }} sx={{ gap: 2 }}>
            <Typography component="h2" variant="h6">Assign an existing account as Owner</Typography>
            <Typography variant="body2" color="text.secondary">
              Existing account credentials are preserved. A pending Owner can be assigned only while their activation invitation is valid.
            </Typography>
            <Box sx={{ display: "flex", gap: 2, alignItems: { xs: "stretch", sm: "center" }, flexDirection: { xs: "column", sm: "row" } }}>
              <FormControl fullWidth>
                <InputLabel id="assign-owner-select-label">Select Owner account</InputLabel>
                <Select
                  labelId="assign-owner-select-label"
                  label="Select Owner account"
                  value={selectedOwnerId}
                  onChange={(event) => setSelectedOwnerId(event.target.value)}
                >
                  {assignableOwners.map((owner) => (
                    <MenuItem key={owner.id} value={owner.id}>{owner.name} ({owner.email}) · {owner.accountStatus}</MenuItem>
                  ))}
                </Select>
              </FormControl>
              <Button type="submit" variant="contained" disabled={!selectedOwnerId || isAssigning} sx={{ minWidth: 160 }}>
                {isAssigning ? "Assigning…" : "Assign Owner"}
              </Button>
            </Box>
            {assignableOwners.length === 0 && (
              <Typography variant="caption" color="text.secondary">
                No eligible unassigned account is available in the first 100 Owner directory records.
              </Typography>
            )}
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
}
