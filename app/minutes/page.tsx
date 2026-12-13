import { redirect } from "next/navigation";

/**
 * The minutes are kept in the office now, not on the public website. An old
 * link shared on WhatsApp goes to the office sign-in instead.
 */
export default function MinutesPage() {
  redirect("/erp/login");
}
