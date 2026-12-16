import { NextResponse, type NextRequest } from "next/server";
import { currentUser } from "@/lib/erp/auth";
import { canDo } from "@/lib/erp/labels";
import { googleOn } from "@/lib/erp/google";
import { widenReaderCookie } from "@/lib/erp/readers";
import { BOARD_SIGN_IN } from "@/lib/board";

/**
 * "Sign in to read" on the board. A member already signed in here (from before
 * the sign-in went site-wide) goes straight back to the board; the committee
 * read the notices in the office; anyone else signs in with Google first, and
 * comes back here.
 */
export async function GET(req: NextRequest) {
  const go = (path: string) => NextResponse.redirect(new URL(path, req.url));
  if (await widenReaderCookie()) return go("/board");
  const office = await currentUser();
  if (office && canDo(office.role, "viewer")) return go("/erp/board");
  return go(googleOn() ? `/erp/google?next=${encodeURIComponent(BOARD_SIGN_IN)}` : "/erp/login");
}
