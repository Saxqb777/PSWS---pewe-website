import { NextResponse, type NextRequest } from "next/server";
import { homePath, officeSignInByEmail } from "@/lib/erp/auth";
import { finishTrip, googleOn, holdForJoin } from "@/lib/erp/google";
import { readerStatus, startReaderSession } from "@/lib/erp/readers";
import { BOARD_SIGN_IN } from "@/lib/board";

/**
 * Back from Google. The committee go into the office as with their password;
 * a member the committee has said yes to goes to the Pewe account; anyone
 * else is asked who they are, and the committee decides.
 */
export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const go = (path: string) => NextResponse.redirect(new URL(path, url.origin));
  if (!googleOn()) return go("/erp/login");
  const end = await finishTrip(
    url.origin,
    url.searchParams.get("code"),
    url.searchParams.get("state"),
    url.searchParams.get("error"),
  );
  // a member who started on the Pewe account hears about it there; the committee on the sign-in page
  if (!end.ok) return go(`${end.next?.startsWith("/erp/pewe") ? "/erp/pewe" : "/erp/login"}?google=${end.why}`);

  if (await officeSignInByEmail(end.email)) return go(end.next ?? homePath());

  const r = await readerStatus(end.email);
  if (r?.status === "approved") {
    await startReaderSession(r.id);
    // one who came from "Sign in to read" on the board goes back to the notices
    return go(end.next === BOARD_SIGN_IN ? "/board" : "/erp/pewe");
  }
  if (r) return go(`/erp/join?s=${r.status}`);
  await holdForJoin(end.email, end.name);
  return go("/erp/join");
}
