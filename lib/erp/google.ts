import "server-only";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

/**
 * Sign in with Google, for the committee and for members.
 *
 * The plain OAuth way, with no library: the person is sent to Google, picks
 * their account, and Google sends them back here with a one-time code. The
 * server swaps the code for the person's verified email, straight from
 * Google over HTTPS with the Society's own secret, so the answer can be
 * trusted as it comes. A random state (against forged returns), a nonce and
 * a PKCE check go with every trip.
 *
 * Set in Vercel: GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET. Without them the
 * Google button is simply not shown and the office works as before.
 */

const AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const ISSUERS = ["https://accounts.google.com", "accounts.google.com"];

/** Only on a computer that is not the live site: a stand-in for Google, so the whole trip can be tested. */
const dev = () => process.env.NODE_ENV !== "production";
const authUrl = () => (dev() && process.env.GOOGLE_TEST_AUTH_URL) || AUTH_URL;
const tokenUrl = () => (dev() && process.env.GOOGLE_TEST_TOKEN_URL) || TOKEN_URL;

export const googleOn = () => !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

/** The trip's own secrets, kept in the browser for ten minutes, only for the way back. */
const TRIP_COOKIE = "psws_google";
/** A Google account not yet known here, carried to the "ask to join" form for fifteen minutes. */
const JOIN_COOKIE = "psws_join";

const b64url = (b: Buffer) => b.toString("base64url");
const same = (a: string, b: string) => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

/** Where Google sends people back to: this site only, never a made-up address. */
export function backUrl(origin: string): string {
  const ok = ["https://pewe-psws.com", "https://www.pewe-psws.com"];
  if (dev()) ok.push("http://localhost:3301", "http://localhost:3300");
  return `${ok.includes(origin) ? origin : "https://pewe-psws.com"}/erp/google/back`;
}

const cookieOpts = (minutes: number, path: string) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path,
  maxAge: minutes * 60,
});

/** The address on Google to send the person to, with the trip's secrets kept in a cookie. */
export async function startTrip(origin: string, next: string | null): Promise<string> {
  const state = b64url(randomBytes(24));
  const nonce = b64url(randomBytes(24));
  const verifier = b64url(randomBytes(48));
  const challenge = b64url(createHash("sha256").update(verifier).digest());
  (await cookies()).set(TRIP_COOKIE, JSON.stringify({ state, nonce, verifier, next }), cookieOpts(10, "/erp/google"));
  const q = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID ?? "",
    redirect_uri: backUrl(origin),
    response_type: "code",
    scope: "openid email profile",
    state,
    nonce,
    code_challenge: challenge,
    code_challenge_method: "S256",
    prompt: "select_account",
  });
  return `${authUrl()}?${q}`;
}

export type TripEnd =
  | { ok: true; email: string; name: string; next: string | null }
  | { ok: false; why: string; next: string | null };

/** Back from Google: check the trip is ours, swap the code for the verified email. */
export async function finishTrip(
  origin: string,
  code: string | null,
  state: string | null,
  error: string | null = null,
): Promise<TripEnd> {
  const jar = await cookies();
  const raw = jar.get(TRIP_COOKIE)?.value;
  jar.delete({ name: TRIP_COOKIE, path: "/erp/google" });
  let trip: {
    state: string;
    nonce: string;
    verifier: string;
    next: string | null;
  };
  try {
    trip = JSON.parse(raw ?? "");
  } catch {
    return { ok: false, why: error ? "cancelled" : "expired", next: null };
  }
  // where the person started, so a failure is told on the page they came from
  const next = typeof trip?.next === "string" ? trip.next : null;
  const fail = (why: string): TripEnd => ({ ok: false, why, next });
  if (error) return fail("cancelled");
  if (!code || !state || !trip?.state || !same(state, trip.state)) return fail("expired");

  let token: { id_token?: string };
  try {
    const res = await fetch(tokenUrl(), {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID ?? "",
        client_secret: process.env.GOOGLE_CLIENT_SECRET ?? "",
        redirect_uri: backUrl(origin),
        grant_type: "authorization_code",
        code_verifier: trip.verifier,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) return fail("google");
    token = await res.json();
  } catch {
    return fail("google");
  }

  // the ID token came straight from Google over HTTPS, for our own secret: its claims are read as they are
  let c: {
    iss?: string;
    aud?: string;
    exp?: number;
    nonce?: string;
    email?: string;
    email_verified?: boolean | string;
    name?: string;
  };
  try {
    c = JSON.parse(Buffer.from(String(token.id_token).split(".")[1] ?? "", "base64url").toString("utf8"));
  } catch {
    return fail("google");
  }
  const verified = c.email_verified === true || c.email_verified === "true";
  if (!ISSUERS.includes(c.iss ?? "") || c.aud !== process.env.GOOGLE_CLIENT_ID) return fail("google");
  if (!c.exp || c.exp * 1000 < Date.now() || !c.nonce || !same(c.nonce, trip.nonce)) return fail("expired");
  if (!c.email || !verified) return fail("email");
  return {
    ok: true,
    email: c.email.trim().toLowerCase(),
    name: String(c.name ?? "").slice(0, 80),
    next,
  };
}

/* ------------------------------------------------------------ a Google account waiting to ask */

const sign = (s: string) =>
  createHmac("sha256", `${process.env.GOOGLE_CLIENT_SECRET ?? ""}:join`)
    .update(s)
    .digest("base64url");

/** Carry a Google account not known here to the "ask to join" form, signed so it cannot be changed on the way. */
export async function holdForJoin(email: string, name: string) {
  const body = b64url(Buffer.from(JSON.stringify({ email, name, until: Date.now() + 15 * 60_000 })));
  (await cookies()).set(JOIN_COOKIE, `${body}.${sign(body)}`, cookieOpts(15, "/erp"));
}

/** The Google account waiting to ask, or null when there is none or it ran out. */
export async function heldForJoin(): Promise<{
  email: string;
  name: string;
} | null> {
  const v = (await cookies()).get(JOIN_COOKIE)?.value ?? "";
  const [body, mac] = v.split(".");
  if (!body || !mac || !same(mac, sign(body))) return null;
  try {
    const j = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    return typeof j.email === "string" && j.until > Date.now() ? { email: j.email, name: String(j.name ?? "") } : null;
  } catch {
    return null;
  }
}

export async function dropJoin() {
  (await cookies()).delete({ name: JOIN_COOKIE, path: "/erp" });
}
