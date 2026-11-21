import type { Metadata } from "next";
import OwnerActivationForm from "@/components/auth/owner-activation-form";

export const metadata: Metadata = {
  title: "Activate Owner Account",
  referrer: "no-referrer",
  robots: {
    index: false,
    follow: false,
  },
};

/** Public invitation route; it is intentionally outside the protected workspace. */
export default function OwnerActivationPage() {
  return <OwnerActivationForm />;
}
