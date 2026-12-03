import type { Metadata, Viewport } from "next";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";

import AppProviders from "./providers";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Avasri Admin",
    template: "%s | Avasri Admin",
  },
  description: "Avasri property operations and administration portal.",
  icons: { icon: "/favicon.svg" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0E3B2E",
};

/**
 * Root document layout shared by every route in the Next.js application.
 * Keep document metadata and global providers here; feature navigation belongs
 * in the workspace layout so future authentication pages can use another shell.
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <AppRouterCacheProvider>
          <AppProviders>{children}</AppProviders>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
