"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Pagination,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import AddOutlinedIcon from "@mui/icons-material/AddOutlined";
import RefreshOutlinedIcon from "@mui/icons-material/RefreshOutlined";
import VpnKeyOutlinedIcon from "@mui/icons-material/VpnKeyOutlined";
import AppLink from "@/components/app-link";
import AdminPageHeading from "@/components/admin/admin-page-heading";
import CredentialDialog from "@/components/admin/credential-dialog";
import StatusChip from "@/components/admin/status-chip";
import {
  createAdminOwner,
  createAdminOwnerWithProperty,
  listAdminOwners,
  reissueOwnerCredential,
  type ActivationCredential,
  type AdminOwner,
  type OwnerDirectoryItem,
} from "@/lib/admin/admin-api";
import { ApiClientError } from "@/lib/api/api-client";

const PAGE_SIZE = 20;

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError) {
    if (error.status === 0) return `${error.message} Confirm that the API is running and NEXT_PUBLIC_API_BASE_URL points to it.`;
    if (error.status === 404) return "The Owner directory endpoint was not found. Install the Platform Admin Owner API patch in avasri-api.";
    if (error.status === 403) return "Your session is not authorized for Platform Admin Owner management.";
    return error.message;
  }
  return error instanceof Error ? error.message : "Unable to load Owner records.";
}

export default function OwnerManagementPage() {
  const [items, setItems] = useState<readonly OwnerDirectoryItem[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [ownerName, setOwnerName] = useState("");
  const [ownerEmail, setOwnerEmail] = useState("");
  const [includeProperty, setIncludeProperty] = useState(false);
  const [propertyName, setPropertyName] = useState("");
  const [propertyAddress, setPropertyAddress] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [credentialOpen, setCredentialOpen] = useState(false);
  const [credentialOwner, setCredentialOwner] = useState<AdminOwner | null>(null);
  const [credential, setCredential] = useState<ActivationCredential | null>(null);

  const loadOwners = useCallback((
    requestedPage: number = page,
    requestedSearch: string = appliedSearch,
    isCurrent: () => boolean = () => true,
  ): Promise<void> => {
    return Promise.resolve()
      .then(() => listAdminOwners({ page: requestedPage, limit: PAGE_SIZE, search: requestedSearch }))
      .then((result) => {
        if (!isCurrent()) return;
        setErrorMessage(null);
        setItems(result.items);
        setTotal(result.total);
        setTotalPages(Math.max(1, result.totalPages));
      })
      .catch((error: unknown) => {
        if (!isCurrent()) return;
        setErrorMessage(getErrorMessage(error));
        setItems([]);
        setTotal(0);
        setTotalPages(1);
      })
      .finally(() => {
        if (isCurrent()) setIsLoading(false);
      });
  }, [appliedSearch, page]);

  useEffect(() => {
    let isCurrent = true;
    void Promise.resolve().then(() => {
      if (isCurrent) return loadOwners(page, appliedSearch, () => isCurrent);
      return undefined;
    });
    return () => { isCurrent = false; };
  }, [loadOwners, page, appliedSearch]);

  useEffect(() => {
    const nextSearch = search.trim();
    const timeout = window.setTimeout(() => {
      if (nextSearch === appliedSearch) return;
      setIsLoading(true);
      setPage(1);
      setAppliedSearch(nextSearch);
    }, 350);
    return () => window.clearTimeout(timeout);
  }, [search, appliedSearch]);

  const resetCreateForm = (): void => {
    setOwnerName("");
    setOwnerEmail("");
    setIncludeProperty(false);
    setPropertyName("");
    setPropertyAddress("");
    setFormError(null);
  };

  const handleCreateOwner = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setFormError(null);
    setIsSubmitting(true);
    try {
      const name = ownerName.trim();
      const email = ownerEmail.trim().toLowerCase();
      const response = includeProperty
        ? await createAdminOwnerWithProperty({
            owner: { name, email },
            property: { name: propertyName.trim(), address: propertyAddress.trim() },
          })
        : await createAdminOwner({ name, email });

      setIsCreateOpen(false);
      setCredentialOwner(response.data.owner);
      setCredential(response.data.activation);
      setCredentialOpen(true);
      resetCreateForm();
      setPage(1);
      setIsLoading(true);
      setErrorMessage(null);
      await loadOwners(1, appliedSearch);
    } catch (error: unknown) {
      setFormError(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReissue = async (owner: AdminOwner): Promise<void> => {
    setErrorMessage(null);
    try {
      const response = await reissueOwnerCredential(owner.id);
      setCredentialOwner(response.data.owner);
      setCredential(response.data.activation);
      setCredentialOpen(true);
      setIsLoading(true);
      await loadOwners();
    } catch (error: unknown) {
      setErrorMessage(getErrorMessage(error));
    }
  };

  return (
    <Stack sx={{ gap: 3 }}>
      <AdminPageHeading
        title="Owners"
        description="Create and manage Owner accounts, activation status and property assignments."
        action={(
          <Button startIcon={<AddOutlinedIcon />} variant="contained" onClick={() => setIsCreateOpen(true)}>
            Create Owner
          </Button>
        )}
      />

      <Card variant="outlined">
        <CardContent>
          <Stack sx={{ gap: 2 }}>
            <Box sx={{ display: "flex", gap: 2, alignItems: "center", flexWrap: "wrap" }}>
              <TextField
                label="Search Owners"
                placeholder="Name or email"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                size="small"
                sx={{ width: { xs: "100%", sm: 360 } }}
              />
              <Box sx={{ flexGrow: 1 }} />
              <Typography color="text.secondary" variant="body2">
                {total.toLocaleString()} Owner {total === 1 ? "account" : "accounts"}
              </Typography>
              <Button
                startIcon={<RefreshOutlinedIcon />}
                onClick={() => { setIsLoading(true); setErrorMessage(null); void loadOwners(); }}
                disabled={isLoading}
                color="inherit"
              >
                Refresh
              </Button>
            </Box>

            {errorMessage && <Alert severity="error" role="alert">{errorMessage}</Alert>}

            {isLoading ? (
              <Box sx={{ py: 7, display: "grid", placeItems: "center" }}>
                <CircularProgress aria-label="Loading Owner directory" />
              </Box>
            ) : items.length === 0 ? (
              <Box sx={{ py: 6, textAlign: "center" }}>
                <Typography variant="h6">{appliedSearch ? "No matching Owners" : "No Owner accounts yet"}</Typography>
                <Typography color="text.secondary" sx={{ mt: 1 }}>
                  {appliedSearch
                    ? "Try another name or email address."
                    : "Create an Owner account to begin onboarding properties."}
                </Typography>
                {!appliedSearch && (
                  <Button sx={{ mt: 2 }} variant="contained" onClick={() => setIsCreateOpen(true)}>
                    Create first Owner
                  </Button>
                )}
              </Box>
            ) : (
              <>
                <TableContainer>
                  <Table aria-label="Owner directory" size="medium">
                    <TableHead>
                      <TableRow>
                        <TableCell>Owner</TableCell>
                        <TableCell>Account</TableCell>
                        <TableCell>Onboarding</TableCell>
                        <TableCell>Properties</TableCell>
                        <TableCell>Created</TableCell>
                        <TableCell align="right">Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {items.map((item) => (
                        <TableRow key={item.owner.id} hover>
                          <TableCell>
                            <Stack sx={{ gap: 0.25 }}>
                              <Typography
                                component={AppLink}
                                href={`/owners/${item.owner.id}`}
                                sx={{ color: "primary.main", fontWeight: 600, textDecoration: "none", "&:hover": { textDecoration: "underline" } }}
                              >
                                {item.owner.name}
                              </Typography>
                              <Typography variant="body2" color="text.secondary">{item.owner.email}</Typography>
                            </Stack>
                          </TableCell>
                          <TableCell><StatusChip status={item.owner.accountStatus} /></TableCell>
                          <TableCell><StatusChip status={item.onboardingStatus} /></TableCell>
                          <TableCell>{item.properties.length}</TableCell>
                          <TableCell>{item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "—"}</TableCell>
                          <TableCell align="right">
                            {item.owner.accountStatus === "pending" && item.onboardingStatus === "pending_activation" ? (
                              <Button
                                size="small"
                                startIcon={<VpnKeyOutlinedIcon />}
                                onClick={() => { void handleReissue(item.owner); }}
                              >
                                Reissue credential
                              </Button>
                            ) : (
                              <Button size="small" component={AppLink} href={`/owners/${item.owner.id}`}>
                                View
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 2, flexWrap: "wrap" }}>
                  <Typography variant="body2" color="text.secondary">
                    Page {page} of {totalPages}
                  </Typography>
                  <Pagination
                    count={totalPages}
                    page={page}
                    onChange={(_event, nextPage) => { setIsLoading(true); setPage(nextPage); }}
                    color="primary"
                    shape="rounded"
                  />
                </Box>
              </>
            )}
          </Stack>
        </CardContent>
      </Card>

      <Dialog open={isCreateOpen} onClose={() => { if (!isSubmitting) { setIsCreateOpen(false); resetCreateForm(); } }} fullWidth maxWidth="sm">
        <DialogTitle>Create Owner account</DialogTitle>
        <Box component="form" onSubmit={(event) => { void handleCreateOwner(event); }}>
          <DialogContent>
            <Stack sx={{ gap: 2, pt: 1 }}>
              {formError && <Alert severity="error" role="alert">{formError}</Alert>}
              <TextField label="Owner full name" value={ownerName} onChange={(event) => setOwnerName(event.target.value)} required fullWidth autoFocus slotProps={{ htmlInput: { minLength: 2, maxLength: 100 } }} />
              <TextField label="Email address" type="email" value={ownerEmail} onChange={(event) => setOwnerEmail(event.target.value)} required fullWidth />
              <FormControlLabel
                control={<Switch checked={includeProperty} onChange={(event) => setIncludeProperty(event.target.checked)} />}
                label="Create the first property with this Owner"
              />
              {includeProperty && (
                <>
                  <TextField label="Property name" value={propertyName} onChange={(event) => setPropertyName(event.target.value)} required fullWidth slotProps={{ htmlInput: { minLength: 2, maxLength: 120 } }} />
                  <TextField label="Property address" value={propertyAddress} onChange={(event) => setPropertyAddress(event.target.value)} fullWidth multiline minRows={2} slotProps={{ htmlInput: { maxLength: 500 } }} />
                </>
              )}
              <Alert severity="info">
                A temporary password will be generated and displayed once after creation. Share it securely; the Owner must activate the account before signing in.
              </Alert>
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => { setIsCreateOpen(false); resetCreateForm(); }} disabled={isSubmitting}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={isSubmitting || !ownerName.trim() || !ownerEmail.trim() || (includeProperty && !propertyName.trim())}>
              {isSubmitting ? "Creating…" : includeProperty ? "Create Owner and Property" : "Create Owner"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <CredentialDialog
        open={credentialOpen}
        owner={credentialOwner}
        credential={credential}
        onClose={() => { setCredentialOpen(false); setCredential(null); setCredentialOwner(null); }}
      />
    </Stack>
  );
}
