import { Chip } from "@mui/material";
import type { AccountStatus, MembershipStatus, OnboardingStatus } from "@/lib/admin/admin-api";

type StatusValue = AccountStatus | MembershipStatus | OnboardingStatus;

const labelByStatus: Record<StatusValue, string> = {
  pending: "Pending",
  active: "Active",
  disabled: "Disabled",
  pending_activation: "Pending activation",
  suspended: "Suspended",
  revoked: "Revoked",
};

export default function StatusChip({ status }: { readonly status: StatusValue }) {
  const color = status === "active"
    ? "success"
    : status === "pending" || status === "pending_activation"
      ? "warning"
      : "default";
  return <Chip size="small" color={color} label={labelByStatus[status]} variant="outlined" />;
}
