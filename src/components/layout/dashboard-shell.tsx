"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  AppBar,
  Box,
  Button,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
} from "@mui/material";
import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";
import ApartmentOutlinedIcon from "@mui/icons-material/ApartmentOutlined";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import HistoryOutlinedIcon from "@mui/icons-material/HistoryOutlined";
import MenuOutlinedIcon from "@mui/icons-material/MenuOutlined";
import CloseOutlinedIcon from "@mui/icons-material/CloseOutlined";
import AppLink from "@/components/app-link";
import AvasriBrand from "@/components/brand/avasri-brand";
import { useAuth } from "@/lib/auth/auth-context";

const DRAWER_WIDTH = 264;
const MOBILE_NAVIGATION_ID = "avasri-admin-mobile-navigation";

const navigationItems = [
  { label: "Dashboard", href: "/dashboard", icon: DashboardOutlinedIcon },
  { label: "Owners", href: "/owners", icon: PeopleAltOutlinedIcon },
  { label: "Properties", href: "/properties", icon: ApartmentOutlinedIcon },
  { label: "Activity Logs", href: "/activity-logs", icon: HistoryOutlinedIcon },
] as const;

interface DashboardShellProps {
  readonly children: React.ReactNode;
}

/** Shared global platform-administrator shell; no property membership selector is used here. */
export default function DashboardShell({ children }: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();

  const closeMobileNavigation = (): void => setMobileOpen(false);
  const handleSignOut = (): void => {
    logout();
    router.replace("/login");
  };

  const navigation = (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <Box sx={{ minHeight: 88, display: "flex", alignItems: "center", justifyContent: "space-between", px: 2.5, gap: 1 }}>
        <AvasriBrand light size={44} />
        <IconButton
          onClick={closeMobileNavigation}
          aria-label="Close navigation menu"
          sx={{ display: { xs: "inline-flex", md: "none" } }}
        >
          <CloseOutlinedIcon aria-hidden="true" />
        </IconButton>
      </Box>

      <Box component="nav" aria-label="Platform administration navigation" sx={{ px: 1.5, pb: 2 }}>
        <Typography sx={{ px: 1.5, pb: 1.25, color: "rgba(255,255,255,0.58)", fontSize: 10, fontWeight: 700, letterSpacing: 1.5 }}>
          ADMINISTRATION
        </Typography>
        <List disablePadding>
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const selected = pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <ListItemButton
                key={item.href}
                component={AppLink}
                href={item.href}
                selected={selected}
                aria-current={selected ? "page" : undefined}
                onClick={closeMobileNavigation}
                sx={{
                  borderRadius: 2,
                  mb: 0.5,
                  minHeight: 46,
                  color: "rgba(255,255,255,0.82)",
                  "& .MuiListItemIcon-root": { color: "inherit" },
                  "&.Mui-selected": {
                    color: "#FFFFFF",
                    backgroundColor: "rgba(168, 213, 161, 0.18)",
                    boxShadow: "inset 3px 0 0 #A8D5A1",
                  },
                  "&.Mui-selected:hover": { backgroundColor: "rgba(168, 213, 161, 0.26)" },
                  "&:hover": { backgroundColor: "rgba(255,255,255,0.08)" },
                }}
              >
                <ListItemIcon sx={{ minWidth: 40, color: "inherit" }}>
                  <Icon fontSize="small" aria-hidden="true" />
                </ListItemIcon>
                <ListItemText primary={item.label} />
              </ListItemButton>
            );
          })}
        </List>
      </Box>

      <Box sx={{ mt: "auto", p: 2, borderTop: "1px solid rgba(255,255,255,0.12)" }}>
        <Typography variant="caption" sx={{ color: "rgba(255,255,255,0.68)" }}>
          Platform workspace
        </Typography>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      {/* Keyboard users can skip the repeated sidebar links and reach page content directly. */}
      <Box component="a" href="#main-content" className="skip-link">
        Skip to main content
      </Box>

      <Drawer
        variant="permanent"
        sx={{
          display: { xs: "none", md: "block" },
          width: DRAWER_WIDTH,
          flexShrink: 0,
          "& .MuiDrawer-paper": {
            width: DRAWER_WIDTH,
            boxSizing: "border-box",
            borderRight: 1,
            borderColor: "rgba(255,255,255,0.12)",
            backgroundColor: "#0E3B2E",
            color: "#FFFFFF",
          },
        }}
      >
        {navigation}
      </Drawer>

      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={closeMobileNavigation}
        ModalProps={{ keepMounted: true }}
        slotProps={{ paper: { id: MOBILE_NAVIGATION_ID, "aria-label": "Mobile Admin navigation" } }}
        sx={{
          display: { xs: "block", md: "none" },
          "& .MuiDrawer-paper": {
            width: DRAWER_WIDTH,
            maxWidth: "85vw",
            backgroundColor: "#0E3B2E",
            color: "#FFFFFF",
          },
        }}
      >
        {navigation}
      </Drawer>

      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
        <AppBar
          position="sticky"
          elevation={0}
          color="inherit"
          component="header"
          sx={{ borderBottom: 1, borderColor: "divider", bgcolor: "rgba(255,255,255,0.96)", backdropFilter: "blur(12px)" }}
        >
          <Toolbar sx={{ gap: 1, flexWrap: "wrap" }}>
            <IconButton
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              aria-controls={MOBILE_NAVIGATION_ID}
              sx={{ display: { xs: "inline-flex", md: "none" }, mr: 1 }}
            >
              <MenuOutlinedIcon aria-hidden="true" />
            </IconButton>

            <Box sx={{ flexGrow: 1, minWidth: 160 }}>
              <Typography component="p" variant="subtitle1" sx={{ fontWeight: 600 }}>
                Platform Administration
              </Typography>
              <Typography component="p" variant="caption" sx={{ color: "text.secondary" }}>
                Global Avasri workspace
              </Typography>
            </Box>

            <Typography variant="body2" sx={{ display: { xs: "none", sm: "block" } }}>
              {user?.name}
            </Typography>
            <Button onClick={handleSignOut} color="primary" size="small">
              Sign out
            </Button>
          </Toolbar>
        </AppBar>

        <Box component="main" id="main-content" tabIndex={-1} sx={{ p: { xs: 2, sm: 3, md: 4 }, outline: "none" }}>
          {children}
        </Box>
      </Box>
    </Box>
  );
}
