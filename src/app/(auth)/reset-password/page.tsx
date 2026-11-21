import type { Metadata } from "next";
import ResetAdminPasswordForm from "@/components/auth/reset-admin-password-form";

// Reset links contain short-lived bearer tokens; do not statically render this route.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Reset Admin Password",
  // Prevent reset tokens in the URL from being sent as a Referer to third parties.
  referrer: "no-referrer",
};

interface ResetPasswordPageProps {
  readonly searchParams: Promise<{ readonly token?: string | string[] }>;
}

/** Read the reset token on the server and pass it only to the first-party reset form. */
export default async function ResetPasswordPage({ searchParams }: ResetPasswordPageProps) {
  const params = await searchParams;
  const token = typeof params.token === "string" ? params.token : "";
  return <ResetAdminPasswordForm token={token} />;
}
