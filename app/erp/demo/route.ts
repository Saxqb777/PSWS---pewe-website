import { NextResponse, type NextRequest } from "next/server";
import { NEXT_OK, demoSit, type DemoSeat } from "@/lib/erp/auth";

/**
 * The preview's door: /erp/demo?as=committee|accountant|member opens the
 * office as that sample person, with no password. Anywhere but the preview
 * it opens nothing and goes to the usual sign-in.
 */
export async function GET(req: NextRequest) {
  const as = req.nextUrl.searchParams.get("as");
  const seat: DemoSeat = as === "accountant" || as === "member" ? as : "committee";
  const next = req.nextUrl.searchParams.get("next") ?? "";
  if (!(await demoSit(seat))) return NextResponse.redirect(new URL("/erp/login", req.url), 303);
  // a member's pages are their portal; the office's pages are the office
  const back = NEXT_OK.test(next) && !next.startsWith("/erp/demo") && !next.startsWith("/erp/login") && (seat === "member") === next.startsWith("/erp/me");
  return NextResponse.redirect(new URL(back ? next : seat === "member" ? "/erp/me" : "/erp", req.url), 303);
}
