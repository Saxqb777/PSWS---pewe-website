import { currentUser } from "@/lib/erp/auth";

/**
 * The bank and branch for an IFSC code, for the office's NEFT letter, from
 * Razorpay's free public IFSC list (ifsc.razorpay.com). Only the code goes
 * out; a code looked up once is kept for a week.
 */
export async function GET(_: Request, { params }: { params: Promise<{ code: string }> }) {
  const u = await currentUser();
  if (!u || u.role === "member") return new Response("Not found", { status: 404 });
  const code = (await params).code.toUpperCase();
  if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(code)) return Response.json(null, { status: 404 });
  try {
    const r = await fetch(`https://ifsc.razorpay.com/${code}`, { next: { revalidate: 7 * 86400 }, signal: AbortSignal.timeout(5000) });
    if (!r.ok) return Response.json(null, { status: 404 });
    const b = await r.json();
    const title = (s: unknown) => String(s ?? "").toLowerCase().replace(/\b[a-z]/g, (c) => c.toUpperCase()).trim();
    return Response.json({ bank: String(b.BANK ?? "").trim(), branch: title(b.BRANCH), city: title(b.CITY) });
  } catch {
    return Response.json(null, { status: 502 });
  }
}
