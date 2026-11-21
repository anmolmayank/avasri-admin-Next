import type { Metadata } from "next";
import ForgotAdminPasswordForm from "@/components/auth/forgot-admin-password-form";

export const metadata: Metadata = {
  title: "Forgot Admin Password",
  referrer: "no-referrer",
};

/** Server route wrapper; the interactive form is an isolated Client Component. */
export default function ForgotPasswordPage() {
  return <ForgotAdminPasswordForm />;
}
