import { redirect } from "next/navigation";

// The members' details record lists phone numbers and Gmails, so it lives in the office now, for admins only.
export default function OldKycReport() {
  redirect("/erp/kyc-report");
}
