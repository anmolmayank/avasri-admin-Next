import { redirect } from "next/navigation";

/** Admin accounts use a global platform role and do not select a property membership. */
export default function SelectPropertyPage() {
  redirect("/dashboard");
}
