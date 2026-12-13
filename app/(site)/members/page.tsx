import { redirect } from "next/navigation";

/** Members sign in has one page now: old links to /members land on it. */
export default function MembersPage() {
  redirect("/erp/login");
}
