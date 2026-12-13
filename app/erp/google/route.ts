import { NextResponse, type NextRequest } from "next/server";
import { NEXT_OK } from "@/lib/erp/auth";
import { googleOn, startTrip } from "@/lib/erp/google";

/** "Sign in with Google": off to Google, with this trip's secrets kept for the way back. */
export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  if (!googleOn()) return NextResponse.redirect(new URL("/erp/login", url.origin));
  const next = url.searchParams.get("next");
  const to = await startTrip(url.origin, next && NEXT_OK.test(next) ? next : null);
  return NextResponse.redirect(to);
}
