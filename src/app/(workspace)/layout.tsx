import type { ReactNode } from "react";
import DashboardShell from "@/components/layout/dashboard-shell";
import AuthProviderGuard from "@/components/auth/auth-provider-guard";

interface WorkspaceLayoutProps {
  readonly children: ReactNode;
}

/** Shared global Admin layout; its client guard complements backend authorization. */
export default function WorkspaceLayout({ children }: WorkspaceLayoutProps) {
  return (
    <AuthProviderGuard>
      <DashboardShell>{children}</DashboardShell>
    </AuthProviderGuard>
  );
}
