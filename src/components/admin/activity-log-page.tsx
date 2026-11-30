"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import FilterAltOutlinedIcon from "@mui/icons-material/FilterAltOutlined";
import RefreshOutlinedIcon from "@mui/icons-material/RefreshOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import AdminPageHeading from "@/components/admin/admin-page-heading";
import {
  getAdminActivityLog,
  listAdminActivityLogs,
  type ActivityActorRole,
  type AdminActivityLog,
  type AdminActivityLogQuery,
} from "@/lib/admin/admin-api";
import { ApiClientError } from "@/lib/api/api-client";

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];

interface ActivityFilters {
  readonly propertyId: string;
  readonly actorId: string;
  readonly actorRole: ActivityActorRole | "";
  readonly action: string;
}

const EMPTY_FILTERS: ActivityFilters = {
  propertyId: "",
  actorId: "",
  actorRole: "",
  action: "",
};

function formatDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(date);
}

function describeApiError(error: unknown): string {
  if (error instanceof ApiClientError) {
    if (error.status === 0) return error.message;
    if (error.status === 401) return "Your Admin session is no longer valid. Sign in again to view audit events.";
    if (error.status === 403) return "This account does not have Platform Admin permission to view global audit events.";
    if (error.status === 404) return "The Admin Activity Log API route was not found. Confirm that the latest Avasri API is deployed.";
    return error.message;
  }
  return error instanceof Error ? error.message : "Something went wrong while loading Activity Logs.";
}

function getRoleColor(role: ActivityActorRole): "secondary" | "primary" | "info" | "default" {
  switch (role) {
    case "platform_admin":
      return "secondary";
    case "owner":
      return "primary";
    case "tenant":
      return "info";
    default:
      return "default";
  }
}

function getRoleLabel(role: ActivityActorRole): string {
  if (role === "platform_admin") return "Platform Admin";
  if (role === "unassigned") return "Unassigned";
  return role[0].toUpperCase() + role.slice(1);
}

function RoleChip({ role }: { readonly role: ActivityActorRole }) {
  return <Chip size="small" color={getRoleColor(role)} variant="outlined" label={getRoleLabel(role)} />;
}

function DetailField({ label, value }: { readonly label: string; readonly value: string | null | undefined }) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography variant="caption" color="text.secondary" component="div">{label}</Typography>
      <Typography variant="body2" sx={{ overflowWrap: "anywhere", fontWeight: 500 }}>
        {value || "—"}
      </Typography>
    </Box>
  );
}

function getEventSummary(total: number, isLoading: boolean): string {
  if (isLoading) return "Loading audit events…";
  const eventLabel = total === 1 ? "event" : "events";
  return `${total.toLocaleString()} ${eventLabel} matching the current filters`;
}

interface AuditEventTableProps {
  readonly items: readonly AdminActivityLog[];
  readonly total: number;
  readonly skip: number;
  readonly limit: number;
  readonly isLoading: boolean;
  readonly errorMessage: string | null;
  readonly onView: (activity: AdminActivityLog) => void;
  readonly onPageChange: (page: number) => void;
  readonly onRowsPerPageChange: (rowsPerPage: number) => void;
}

function AuditEventTable({
  items,
  total,
  skip,
  limit,
  isLoading,
  errorMessage,
  onView,
  onPageChange,
  onRowsPerPageChange,
}: AuditEventTableProps) {
  if (isLoading) {
    return (
      <Box sx={{ py: 8, display: "grid", placeItems: "center" }}>
        <CircularProgress aria-label="Loading Activity Logs" />
      </Box>
    );
  }

  if (errorMessage) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography color="text.secondary" variant="body2">Audit events could not be displayed.</Typography>
      </Box>
    );
  }

  if (items.length === 0) {
    let emptyMessage = "Try changing or clearing the filters.";
    if (total === 0) {
      emptyMessage = "There are no audit events for the selected filters yet.";
    }
    return (
      <Box sx={{ py: 8, px: 3, textAlign: "center" }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>No activity events found</Typography>
        <Typography color="text.secondary" variant="body2">{emptyMessage}</Typography>
      </Box>
    );
  }

  return (
    <>
      <TableContainer sx={{ overflowX: "auto" }}>
        <Table aria-label="Platform activity log events" size="medium">
          <TableHead>
            <TableRow>
              <TableCell>Activity</TableCell>
              <TableCell>Actor</TableCell>
              <TableCell>Role</TableCell>
              <TableCell>Property</TableCell>
              <TableCell>Recorded at</TableCell>
              <TableCell align="right">Details</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {items.map((item) => (
              <TableRow key={item.id} hover>
                <TableCell sx={{ minWidth: 230 }}>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>{item.action}</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{
                    maxWidth: 360,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}>
                    {item.description}
                  </Typography>
                </TableCell>
                <TableCell sx={{ minWidth: 150 }}>
                  <Typography variant="body2" sx={{ fontFamily: "monospace", fontSize: "0.8rem" }}>{item.actor_id}</Typography>
                </TableCell>
                <TableCell><RoleChip role={item.actor_role} /></TableCell>
                <TableCell sx={{ minWidth: 150 }}>
                  <Typography variant="body2" sx={{ fontFamily: "monospace", fontSize: "0.8rem" }}>
                    {item.property_id || "Global"}
                  </Typography>
                </TableCell>
                <TableCell sx={{ minWidth: 190 }}>
                  <Typography variant="body2">{formatDate(item.created_at)}</Typography>
                </TableCell>
                <TableCell align="right">
                  <Button
                    size="small"
                    variant="text"
                    startIcon={<VisibilityOutlinedIcon />}
                    onClick={() => onView(item)}
                    aria-label={`View details for ${item.action} event`}
                  >
                    View
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination
        component="div"
        count={total}
        page={Math.floor(skip / limit)}
        onPageChange={(_event, page) => onPageChange(page)}
        rowsPerPage={limit}
        rowsPerPageOptions={PAGE_SIZE_OPTIONS}
        onRowsPerPageChange={(event) => onRowsPerPageChange(Number(event.target.value))}
        labelRowsPerPage="Events per page"
      />
    </>
  );
}

function DetailDialogContent({
  detailLoading,
  detailError,
  selectedActivity,
}: {
  readonly detailLoading: boolean;
  readonly detailError: string | null;
  readonly selectedActivity: AdminActivityLog | null;
}) {
  if (detailLoading) {
    return (
      <Box sx={{ py: 5, display: "grid", placeItems: "center" }}>
        <CircularProgress aria-label="Loading event details" />
      </Box>
    );
  }
  if (detailError) {
    return <Alert severity="error">{detailError}</Alert>;
  }
  if (!selectedActivity) return null;

  return (
    <Stack sx={{ gap: 2 }}>
      <Box>
        <Typography variant="overline" color="text.secondary">Action</Typography>
        <Typography variant="h6" sx={{ overflowWrap: "anywhere" }}>{selectedActivity.action}</Typography>
      </Box>
      <DetailField label="Description" value={selectedActivity.description} />
      <Box>
        <Typography variant="caption" color="text.secondary" component="div">Actor role</Typography>
        <RoleChip role={selectedActivity.actor_role} />
      </Box>
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
        <DetailField label="Actor ID" value={selectedActivity.actor_id} />
        <DetailField label="Property ID" value={selectedActivity.property_id} />
        <DetailField label="Target type" value={selectedActivity.target_type} />
        <DetailField label="Target ID" value={selectedActivity.target_id} />
        <DetailField label="Recorded at" value={formatDate(selectedActivity.created_at)} />
        <DetailField label="Activity ID" value={selectedActivity.id} />
      </Box>
    </Stack>
  );
}

export default function ActivityLogPage() {
  const [draftFilters, setDraftFilters] = useState<ActivityFilters>(EMPTY_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState<ActivityFilters>(EMPTY_FILTERS);
  const [skip, setSkip] = useState(0);
  const [limit, setLimit] = useState(20);
  const [items, setItems] = useState<readonly AdminActivityLog[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [detailOpen, setDetailOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [selectedActivity, setSelectedActivity] = useState<AdminActivityLog | null>(null);

  const requestQuery = useMemo<AdminActivityLogQuery>(() => ({
    skip,
    limit,
    ...(appliedFilters.propertyId.trim() ? { propertyId: appliedFilters.propertyId.trim() } : {}),
    ...(appliedFilters.actorId.trim() ? { actorId: appliedFilters.actorId.trim() } : {}),
    ...(appliedFilters.actorRole ? { actorRole: appliedFilters.actorRole } : {}),
    ...(appliedFilters.action.trim() ? { action: appliedFilters.action.trim() } : {}),
  }), [skip, limit, appliedFilters]);

  const loadActivityLogs = useCallback(async (
    query: AdminActivityLogQuery,
    isCurrent: () => boolean = () => true,
  ): Promise<void> => {
    try {
      const result = await listAdminActivityLogs(query);
      if (!isCurrent()) return;
      setItems(result.items);
      setTotal(result.total);
      setErrorMessage(null);
    } catch (error: unknown) {
      if (!isCurrent()) return;
      setItems([]);
      setTotal(0);
      setErrorMessage(describeApiError(error));
    } finally {
      if (isCurrent()) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let isCurrent = true;
    // Defer the request kickoff by one microtask so loading state changes are
    // not performed synchronously during React's effect execution.
    void Promise.resolve().then(() => {
      if (!isCurrent) return;
      setIsLoading(true);
      return loadActivityLogs(requestQuery, () => isCurrent);
    });
    return () => { isCurrent = false; };
  }, [loadActivityLogs, requestQuery]);

  const handleFilterChange = <K extends keyof ActivityFilters>(key: K, value: ActivityFilters[K]): void => {
    setDraftFilters((current) => ({ ...current, [key]: value }));
  };

  const applyFilters = (): void => {
    setSkip(0);
    setAppliedFilters({ ...draftFilters });
  };

  const clearFilters = (): void => {
    setDraftFilters(EMPTY_FILTERS);
    setAppliedFilters(EMPTY_FILTERS);
    setSkip(0);
  };

  const openDetails = async (activity: AdminActivityLog): Promise<void> => {
    setSelectedActivity(activity);
    setDetailError(null);
    setDetailLoading(true);
    setDetailOpen(true);
    try {
      const detail = await getAdminActivityLog(activity.id);
      setSelectedActivity(detail);
    } catch (error: unknown) {
      setDetailError(describeApiError(error));
    } finally {
      setDetailLoading(false);
    }
  };

  const closeDetails = (): void => {
    setDetailOpen(false);
    setDetailError(null);
  };

  const refresh = (): void => {
    setIsLoading(true);
    void loadActivityLogs(requestQuery);
  };

  return (
    <Stack sx={{ gap: 3 }}>
      <AdminPageHeading
        title="Activity Logs"
        description="Review immutable platform audit events across Avasri properties and user roles."
        action={
          <Button
            variant="outlined"
            startIcon={<RefreshOutlinedIcon />}
            onClick={refresh}
            disabled={isLoading}
          >
            Refresh
          </Button>
        }
      />

      <Card variant="outlined">
        <CardContent>
          <Stack sx={{ gap: 2 }}>
            <Stack direction="row" sx={{ alignItems: "center", gap: 1 }}>
              <FilterAltOutlinedIcon color="action" fontSize="small" aria-hidden="true" />
              <Typography component="h2" variant="h6">Filter audit events</Typography>
            </Stack>

            <Box sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))", xl: "repeat(4, minmax(0, 1fr))" },
              gap: 2,
            }}>
              <TextField
                label="Property ID"
                size="small"
                value={draftFilters.propertyId}
                onChange={(event) => handleFilterChange("propertyId", event.target.value)}
                slotProps={{ htmlInput: { maxLength: 100 } }}
              />
              <TextField
                label="Actor ID"
                size="small"
                value={draftFilters.actorId}
                onChange={(event) => handleFilterChange("actorId", event.target.value)}
                slotProps={{ htmlInput: { maxLength: 100 } }}
              />
              <FormControl size="small">
                <InputLabel id="activity-role-label">Actor role</InputLabel>
                <Select
                  labelId="activity-role-label"
                  label="Actor role"
                  value={draftFilters.actorRole}
                  onChange={(event) => handleFilterChange("actorRole", event.target.value as ActivityFilters["actorRole"])}
                >
                  <MenuItem value="">All roles</MenuItem>
                  <MenuItem value="platform_admin">Platform Admin</MenuItem>
                  <MenuItem value="owner">Owner</MenuItem>
                  <MenuItem value="tenant">Tenant</MenuItem>
                  <MenuItem value="unassigned">Unassigned (legacy)</MenuItem>
                </Select>
              </FormControl>
              <TextField
                label="Action"
                size="small"
                value={draftFilters.action}
                onChange={(event) => handleFilterChange("action", event.target.value)}
                slotProps={{ htmlInput: { maxLength: 100 } }}
                helperText="Matches the action field exactly."
              />
            </Box>

            <Stack direction="row" sx={{ justifyContent: "flex-end", gap: 1, flexWrap: "wrap" }}>
              <Button variant="text" onClick={clearFilters}>Clear filters</Button>
              <Button variant="contained" onClick={applyFilters}>Apply filters</Button>
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      {errorMessage && (
        <Alert severity="error" action={<Button color="inherit" size="small" onClick={refresh}>Retry</Button>}>
          {errorMessage}
        </Alert>
      )}

      <Card variant="outlined">
        <CardContent sx={{ p: 0, "&:last-child": { pb: 0 } }}>
          <Stack direction={{ xs: "column", sm: "row" }} sx={{ p: 2, alignItems: { sm: "center" }, justifyContent: "space-between", gap: 1 }}>
            <Box>
              <Typography component="h2" variant="h6">Audit event history</Typography>
              <Typography variant="body2" color="text.secondary">
                {getEventSummary(total, isLoading)}
              </Typography>
            </Box>
            <Chip size="small" variant="outlined" label="Read only · Platform Admin" />
          </Stack>
          <Divider />

          <AuditEventTable
            items={items}
            total={total}
            skip={skip}
            limit={limit}
            isLoading={isLoading}
            errorMessage={errorMessage}
            onView={(item) => { void openDetails(item); }}
            onPageChange={(page) => setSkip(page * limit)}
            onRowsPerPageChange={(rowsPerPage) => {
              setLimit(rowsPerPage);
              setSkip(0);
            }}
          />
        </CardContent>
      </Card>

      <Dialog open={detailOpen} onClose={closeDetails} fullWidth maxWidth="sm" aria-labelledby="activity-detail-title">
        <DialogTitle id="activity-detail-title">Activity event details</DialogTitle>
        <DialogContent dividers>
          <DetailDialogContent
            detailLoading={detailLoading}
            detailError={detailError}
            selectedActivity={selectedActivity}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDetails}>Close</Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
