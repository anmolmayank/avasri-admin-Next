import { redirect } from "next/navigation";

/** Send the application root to its initial workspace route. */
export default function HomePage(): never {
  redirect("/dashboard");
}
