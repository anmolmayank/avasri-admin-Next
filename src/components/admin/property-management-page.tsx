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
  FormControl,
  InputLabel,
  MenuItem,
  Pagination,
  Select,
  Stack,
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
import AppLink from "@/components/app-link";
import AdminPageHeading from "@/components/admin/admin-page-heading";
import StatusChip from "@/components/admin/status-chip";
import {
  createPropertyForOwner,
  listAdminOwners,
  listAdminProperties,
  type AdminOwner,
  type PropertyDirectoryItem,
} from "@/lib/admin/admin-api";
import { ApiClientError } from "@/lib/api/api-client";

const PAGE_SIZE = 20;

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError) {
    if (error.status === 0) return `${error.message} Confirm that the API is running and NEXT_PUBLIC_API_BASE_URL points to it.`;
    if (error.status === 404) return "The Property directory endpoint was not found. Install the Platform Admin Owner/Property API patch in avasri-api.";
    if (error.status === 403) return "Your session is not authorized for Platform Admin Property management.";
    return error.message;
  }
  return error instanceof Error ? error.message : "Unable to load Property records.";
}

export default function PropertyManagementPage() {
  const [items, setItems] = useState<readonly PropertyDirectoryItem[]>([]);
  const [owners, setOwners] = useState<readonly AdminOwner[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [propertyName, setPropertyName] = useState("");
  const [propertyAddress, setPropertyAddress] = useState("");
  const [ownerId, setOwnerId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const loadProperties = useCallback((
    requestedPage: number = page,
    requestedSearch: string = appliedSearch,
    isCurrent: () => boolean = () => true,
  ): Promise<void> => {
    return Promise.resolve()
      .then(() => Promise.all([
        listAdminProperties({ page: requestedPage, limit: PAGE_SIZE, search: requestedSearch }),
        listAdminOwners({ page: 1, limit: 100 }),
      ]))
      .then(([propertyResult, ownerResult]) => {
        if (!isCurrent()) return;
        setErrorMessage(null);
        setItems(propertyResult.items);
        setTotal(propertyResult.total);
        setTotalPages(Math.max(1, propertyResult.totalPages));
        setOwners(ownerResult.items.map((item) => item.owner));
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
      if (isCurrent) return loadProperties(page, appliedSearch, () => isCurrent);
      return undefined;
    });
    return () => { isCurrent = false; };
  }, [loadProperties, page, appliedSearch]);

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

  const resetForm = (): void => {
    setPropertyName("");
    setPropertyAddress("");
    setOwnerId("");
    setFormError(null);
  };

  const handleCreateProperty = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setFormError(null);
    setIsSubmitting(true);
    try {
      await createPropertyForOwner({
        name: propertyName.trim(),
        address: propertyAddress.trim(),
        ownerId,
      });
      setIsCreateOpen(false);
      resetForm();
      setPage(1);
      setIsLoading(true);
      setErrorMessage(null);
      await loadProperties(1, appliedSearch);
    } catch (error: unknown) {
      setFormError(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Stack sx={{ gap: 3 }}>
      <AdminPageHeading
        title="Properties"
        description="View the platform-wide property directory and manage Owner assignments."
        action={(
          <Button startIcon={<AddOutlinedIcon />} variant="contained" onClick={() => setIsCreateOpen(true)}>
            Create Property
          </Button>
        )}
      />

      <Card variant="outlined">
        <CardContent>
          <Stack sx={{ gap: 2 }}>
            <Box sx={{ display: "flex", gap: 2, alignItems: "center", flexWrap: "wrap" }}>
              <TextField
                label="Search Properties"
                placeholder="Property name or address"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                size="small"
                sx={{ width: { xs: "100%", sm: 360 } }}
              />
              <Box sx={{ flexGrow: 1 }} />
              <Typography color="text.secondary" variant="body2">
                {total.toLocaleString()} {total === 1 ? "property" : "properties"}
              </Typography>
              <Button startIcon={<RefreshOutlinedIcon />} onClick={() => { setIsLoading(true); setErrorMessage(null); void loadProperties(); }} disabled={isLoading} color="inherit">
                Refresh
              </Button>
            </Box>
            {errorMessage && <Alert severity="error" role="alert">{errorMessage}</Alert>}

            {isLoading ? (
              <Box sx={{ py: 7, display: "grid", placeItems: "center" }}>
                <CircularProgress aria-label="Loading Property directory" />
              </Box>
            ) : items.length === 0 ? (
              <Box sx={{ py: 6, textAlign: "center" }}>
                <Typography variant="h6">{appliedSearch ? "No matching Properties" : "No properties yet"}</Typography>
                <Typography color="text.secondary" sx={{ mt: 1 }}>
                  {appliedSearch ? "Try another property name or address." : "Create a property and assign an Owner to begin."}
                </Typography>
                {!appliedSearch && (
                  <Button sx={{ mt: 2 }} variant="contained" onClick={() => setIsCreateOpen(true)}>
                    Create first Property
                  </Button>
                )}
              </Box>
            ) : (
              <>
                <TableContainer>
                  <Table aria-label="Property directory">
                    <TableHead>
                      <TableRow>
                        <TableCell>Property</TableCell>
                        <TableCell>Address</TableCell>
                        <TableCell>Owners</TableCell>
                        <TableCell>Membership status</TableCell>
                        <TableCell align="right">Details</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {items.map((item) => {
                        const activeOwners = item.owners.filter((membership) => membership.status === "active").length;
                        const pendingOwners = item.owners.filter((membership) => membership.status === "pending").length;
                        return (
                          <TableRow key={item.property._id} hover>
                            <TableCell>
                              <Typography
                                component={AppLink}
                                href={`/properties/${item.property._id}`}
                                sx={{ color: "primary.main", fontWeight: 600, textDecoration: "none", "&:hover": { textDecoration: "underline" } }}
                              >
                                {item.property.name}
                              </Typography>
                            </TableCell>
                            <TableCell>{item.property.address || "—"}</TableCell>
                            <TableCell>{item.owners.length}</TableCell>
                            <TableCell>
                              <Stack direction="row" sx={{ gap: 0.75, flexWrap: "wrap" }}>
                                {activeOwners > 0 && <StatusChip status="active" />}
                                {pendingOwners > 0 && <StatusChip status="pending" />}
                                {activeOwners === 0 && pendingOwners === 0 && <Typography variant="body2" color="text.secondary">No active Owner</Typography>}
                              </Stack>
                            </TableCell>
                            <TableCell align="right">
                              <Button size="small" component={AppLink} href={`/properties/${item.property._id}`}>View</Button>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 2, flexWrap: "wrap" }}>
                  <Typography variant="body2" color="text.secondary">Page {page} of {totalPages}</Typography>
                  <Pagination count={totalPages} page={page} onChange={(_event, nextPage) => { setIsLoading(true); setPage(nextPage); }} color="primary" shape="rounded" />
                </Box>
              </>
            )}
          </Stack>
        </CardContent>
      </Card>

      <Dialog open={isCreateOpen} onClose={() => { if (!isSubmitting) { setIsCreateOpen(false); resetForm(); } }} fullWidth maxWidth="sm">
        <DialogTitle>Create Property and assign Owner</DialogTitle>
        <Box component="form" onSubmit={(event) => { void handleCreateProperty(event); }}>
          <DialogContent>
            <Stack sx={{ gap: 2, pt: 1 }}>
              {formError && <Alert severity="error" role="alert">{formError}</Alert>}
              <TextField label="Property name" value={propertyName} onChange={(event) => setPropertyName(event.target.value)} required fullWidth slotProps={{ htmlInput: { minLength: 2, maxLength: 120 } }} />
              <TextField label="Property address" value={propertyAddress} onChange={(event) => setPropertyAddress(event.target.value)} fullWidth multiline minRows={2} slotProps={{ htmlInput: { maxLength: 500 } }} />
              <FormControl required fullWidth>
                <InputLabel id="property-owner-select-label">Assign Owner</InputLabel>
                <Select
                  labelId="property-owner-select-label"
                  label="Assign Owner"
                  value={ownerId}
                  onChange={(event) => setOwnerId(event.target.value)}
                >
                  {owners.map((owner) => (
                    <MenuItem key={owner.id} value={owner.id} disabled={owner.accountStatus === "disabled"}>
                      {owner.name} ({owner.email}) · {owner.accountStatus}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              {owners.length === 0 && (
                <Alert severity="warning">No Owner accounts are available. Create an Owner first from the Owners page.</Alert>
              )}
              <Alert severity="info">
                This creates the property and Owner membership in one backend transaction. Existing account credentials are not changed.
              </Alert>
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => { setIsCreateOpen(false); resetForm(); }} disabled={isSubmitting}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={isSubmitting || !propertyName.trim() || !ownerId}>
              {isSubmitting ? "Creating…" : "Create Property"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Stack>
  );
}
