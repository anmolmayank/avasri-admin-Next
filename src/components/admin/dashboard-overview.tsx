"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Divider,
  Stack,
  Typography,
} from "@mui/material";
import ApartmentOutlinedIcon from "@mui/icons-material/ApartmentOutlined";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import ArrowForwardOutlinedIcon from "@mui/icons-material/ArrowForwardOutlined";
import AdminPageHeading from "@/components/admin/admin-page-heading";
import StatusChip from "@/components/admin/status-chip";
import AppLink from "@/components/app-link";
import { listAdminOwners, listAdminProperties, type OwnerDirectoryItem, type PropertyDirectoryItem } from "@/lib/admin/admin-api";
import { ApiClientError } from "@/lib/api/api-client";

interface DashboardData {
  readonly ownerTotal: number;
  readonly propertyTotal: number;
  readonly recentOwners: readonly OwnerDirectoryItem[];
  readonly recentProperties: readonly PropertyDirectoryItem[];
}

export default function DashboardOverview() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadDashboard = useCallback((isCurrent: () => boolean = () => true): Promise<void> => {
    // Start the request in a microtask. This guarantees that an API client which
    // throws synchronously cannot cause a state update during effect execution.
    return Promise.resolve()
      .then(() => Promise.all([
        listAdminOwners({ page: 1, limit: 5 }),
        listAdminProperties({ page: 1, limit: 5 }),
      ]))
      .then(([owners, properties]) => {
        if (!isCurrent()) return;
        setErrorMessage(null);
        setData({
          ownerTotal: owners.total,
          propertyTotal: properties.total,
          recentOwners: owners.items,
          recentProperties: properties.items,
        });
      })
      .catch((error: unknown) => {
        if (!isCurrent()) return;
        const message = error instanceof ApiClientError
          ? error.status === 0
            ? `${error.message} Confirm that the API is running and NEXT_PUBLIC_API_BASE_URL points to it.`
            : error.status === 404
              ? "The Platform Admin directory endpoints are missing. Apply the Owner/Property onboarding API patch to avasri-api."
              : error.status === 403
                ? "Your current session does not have Platform Admin permission to read this data."
                : error.message
          : error instanceof Error ? error.message : "Unable to load the Admin overview.";
        setErrorMessage(message);
        setData(null);
      })
      .finally(() => {
        if (isCurrent()) setIsLoading(false);
      });
  }, []);

  useEffect(() => {
    let isCurrent = true;
    void Promise.resolve().then(() => {
      if (isCurrent) return loadDashboard(() => isCurrent);
      return undefined;
    });
    return () => { isCurrent = false; };
  }, [loadDashboard]);

  return (
    <Stack sx={{ gap: 3 }}>
      <AdminPageHeading
        title="Dashboard"
        description="Live platform overview from the Avasri API."
        action={<Button component={AppLink} href="/owners" variant="contained" startIcon={<PeopleAltOutlinedIcon />}>Manage Owners</Button>}
      />

      {errorMessage && (
        <Alert severity="error" action={<Button color="inherit" size="small" onClick={() => { setIsLoading(true); setErrorMessage(null); void loadDashboard(); }}>Retry</Button>}>
          {errorMessage}
        </Alert>
      )}

      {isLoading ? (
        <Box sx={{ py: 9, display: "grid", placeItems: "center" }}>
          <CircularProgress aria-label="Loading live dashboard data" />
        </Box>
      ) : data ? (
        <>
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" }, gap: 2 }}>
            <Card variant="outlined">
              <CardContent>
                <Stack direction="row" sx={{ gap: 2, alignItems: "center" }}>
                  <Box sx={{ width: 48, height: 48, borderRadius: 2, bgcolor: "action.hover", display: "grid", placeItems: "center" }}>
                    <PeopleAltOutlinedIcon color="primary" />
                  </Box>
                  <Box>
                    <Typography color="text.secondary" variant="body2">Total Owner accounts</Typography>
                    <Typography variant="h3" sx={{ fontWeight: 700 }}>{data.ownerTotal.toLocaleString()}</Typography>
                  </Box>
                </Stack>
                <Button component={AppLink} href="/owners" size="small" endIcon={<ArrowForwardOutlinedIcon />} sx={{ mt: 1 }}>View Owners</Button>
              </CardContent>
            </Card>
            <Card variant="outlined">
              <CardContent>
                <Stack direction="row" sx={{ gap: 2, alignItems: "center" }}>
                  <Box sx={{ width: 48, height: 48, borderRadius: 2, bgcolor: "action.hover", display: "grid", placeItems: "center" }}>
                    <ApartmentOutlinedIcon color="primary" />
                  </Box>
                  <Box>
                    <Typography color="text.secondary" variant="body2">Total Properties</Typography>
                    <Typography variant="h3" sx={{ fontWeight: 700 }}>{data.propertyTotal.toLocaleString()}</Typography>
                  </Box>
                </Stack>
                <Button component={AppLink} href="/properties" size="small" endIcon={<ArrowForwardOutlinedIcon />} sx={{ mt: 1 }}>View Properties</Button>
              </CardContent>
            </Card>
          </Box>

          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", lg: "repeat(2, minmax(0, 1fr))" }, gap: 2 }}>
            <Card variant="outlined">
              <CardContent>
                <Stack sx={{ gap: 2 }}>
                  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 1 }}>
                    <Typography component="h2" variant="h6">Recently added Owners</Typography>
                    <Button component={AppLink} href="/owners" size="small">View all</Button>
                  </Box>
                  {data.recentOwners.length === 0 ? (
                    <Typography color="text.secondary" variant="body2">No Owner accounts have been onboarded yet.</Typography>
                  ) : data.recentOwners.map((item, index) => (
                    <Box key={item.owner.id}>
                      <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", gap: 2 }}>
                        <Box sx={{ minWidth: 0 }}>
                          <Typography component={AppLink} href={`/owners/${item.owner.id}`} sx={{ fontWeight: 600, textDecoration: "none", color: "primary.main" }}>{item.owner.name}</Typography>
                          <Typography variant="body2" color="text.secondary" noWrap>{item.owner.email}</Typography>
                        </Box>
                        <StatusChip status={item.onboardingStatus} />
                      </Stack>
                      {index < data.recentOwners.length - 1 && <Divider sx={{ mt: 1.5 }} />}
                    </Box>
                  ))}
                </Stack>
              </CardContent>
            </Card>

            <Card variant="outlined">
              <CardContent>
                <Stack sx={{ gap: 2 }}>
                  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 1 }}>
                    <Typography component="h2" variant="h6">Recently added Properties</Typography>
                    <Button component={AppLink} href="/properties" size="small">View all</Button>
                  </Box>
                  {data.recentProperties.length === 0 ? (
                    <Typography color="text.secondary" variant="body2">No properties have been created yet.</Typography>
                  ) : data.recentProperties.map((item, index) => (
                    <Box key={item.property._id}>
                      <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", gap: 2 }}>
                        <Box sx={{ minWidth: 0 }}>
                          <Typography component={AppLink} href={`/properties/${item.property._id}`} sx={{ fontWeight: 600, textDecoration: "none", color: "primary.main" }}>{item.property.name}</Typography>
                          <Typography variant="body2" color="text.secondary" noWrap>{item.property.address || "No address provided"}</Typography>
                        </Box>
                        <Typography variant="body2" color="text.secondary">{item.owners.length} Owner{item.owners.length === 1 ? "" : "s"}</Typography>
                      </Stack>
                      {index < data.recentProperties.length - 1 && <Divider sx={{ mt: 1.5 }} />}
                    </Box>
                  ))}
                </Stack>
              </CardContent>
            </Card>
          </Box>
          <Typography variant="caption" color="text.secondary">
            Counts and directory entries are fetched from the authenticated Platform Admin API. No demonstration records are inserted by the UI.
          </Typography>
        </>
      ) : null}
    </Stack>
  );
}
