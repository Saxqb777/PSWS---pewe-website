import Link from "next/link";
import { connection } from "next/server";
import { currentUser } from "@/lib/erp/auth";
import { HEADS, PURPOSES, canDo, inr, showDay, type Head, type Purpose } from "@/lib/erp/labels";
import { currentReader } from "@/lib/erp/readers";
import { peweAccount, type Month } from "@/lib/erp/pewe-account";
import { googleOn } from "@/lib/erp/google";
import { GoogleButton, GOOGLE_SAYS } from "@/components/erp/google-button";
import { Door } from "@/components/site/door";
import pewe from "@/components/pewe/pewe.module.css";
import d from "@/components/site/door.module.css";
import g from "@/components/erp/google.module.css";
import p from "@/components/erp/portal.module.css";
import a from "@/components/erp/pewe-account.module.css";
import { signOutReader } from "./actions";

export const metadata = { title: "The Pewe account" };

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const monthName = (ym: string) => `${MONTHS[Number(ym.slice(5, 7)) - 1]} ${ym.slice(0, 4)}`;
const fyName = (fy: string) => `April ${fy.slice(0, 4)} to March ${Number(fy.slice(0, 4)) + 1}`;
const headName = (k: string) => HEADS[k as Head]?.en ?? "Other";
const purposeName = (k: string) => PURPOSES[k as Purpose]?.en ?? "Other";
const times = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/**
 * The Pewe account for members: what is left, the money that came in and the
 * money given out, in totals only. A member the committee said yes to sees
 * it; so does anyone in the committee, to see what members see.
 */
export default async function PeweAccountPage({
  searchParams,
}: {
  searchParams: Promise<{ fy?: string; out?: string; google?: string }>;
}) {
  await connection();
  const sp = await searchParams;
  const [reader, office] = await Promise.all([currentReader(), currentUser()]);
  const committee = !reader && office && canDo(office.role, "viewer") ? office : null;

  if (!reader && !committee) {
    const says = sp.google ? GOOGLE_SAYS[sp.google] : null;
    return (
      <Door
        eyebrow="PSWS · The Pewe account"
        title={
          <>
            The Pewe account. <em>For members of the Society.</em>
          </>
        }
        plate={
          <>
            {sp.out === "1" && (
              <p className={`${g.msg} ${g.ok}`} role="status">
                You are signed out on this phone.
              </p>
            )}
            {says && (
              <p className={g.msg} role="alert">
                {says}
              </p>
            )}
            {googleOn() ? (
              <>
                <p className={d.note}>Sign in with your Google account (Gmail). No password to remember.</p>
                <GoogleButton next="/erp/pewe" />
                <p className={d.small}>
                  The first time, you give your name, mobile and town, and one of the committee says yes.
                </p>
              </>
            ) : (
              <p className={d.note}>Google sign-in is not switched on yet. Please check again later.</p>
            )}
          </>
        }
      >
        <p className={pewe.text}>
          What is in the Society&rsquo;s account now, the money that came in and the money given out, month by month.
          Totals only: no names, no phone numbers.
        </p>
      </Door>
    );
  }

  const acc = await peweAccount(typeof sp.fy === "string" ? sp.fy : null);
  const both = new Map<string, { in?: Month; out?: Month }>();
  for (const m of acc.inMonths) both.set(m.month, { ...both.get(m.month), in: m });
  for (const m of acc.outMonths) both.set(m.month, { ...both.get(m.month), out: m });
  const rows = [...both.entries()].sort((x, y) => y[0].localeCompare(x[0]));
  const most = Math.max(acc.inTotal, acc.outTotal, 1);

  return (
    <>
      <header className={p.top}>
        <Link href="/erp/pewe" className={p.brand}>
          PSWS <span>Pewe account</span>
        </Link>
        {committee ? (
          <Link href="/erp" className={p.office}>
            Office
          </Link>
        ) : (
          <form action={signOutReader}>
            <button type="submit" className={p.office}>
              Sign out
            </button>
          </form>
        )}
      </header>

      <main className={`${p.main} ${a.page}`}>
        {committee && (
          <p className={a.preview}>
            This is the page members see. Only totals: no names, no phones, no single payments.{" "}
            <Link href="/erp/readers">Who can see it</Link>
          </p>
        )}

        <section className={a.balance} aria-labelledby="left">
          <p className={a.kicker} id="left">
            In the account now
          </p>
          <p className={a.big}>{inr(acc.total)}</p>
          <p className={a.asOf}>{acc.lastOn ? `Written up to ${showDay(acc.lastOn)}` : "Nothing written yet"}</p>
          <ul className={a.funds} aria-label="By fund">
            {acc.funds
              .filter((f) => f.paise !== 0)
              .map((f) => (
                <li key={f.head}>
                  <span>{headName(f.head)}</span>
                  <b>{inr(f.paise)}</b>
                </li>
              ))}
          </ul>
        </section>

        <nav className={a.years} aria-label="Year">
          {acc.years.map((fy) => (
            <Link key={fy} href={`/erp/pewe?fy=${fy}`} aria-current={fy === acc.fy ? "page" : undefined}>
              {fy}
            </Link>
          ))}
        </nav>
        <p className={a.fyName}>{fyName(acc.fy)}</p>

        <section className={a.two}>
          <div className={`${a.side} ${a.inSide}`}>
            <h2>Received</h2>
            <p className={a.sum}>{inr(acc.inTotal)}</p>
            <span
              className={a.bar}
              style={
                {
                  "--w": `${(acc.inTotal / most) * 100}%`,
                } as React.CSSProperties
              }
            />
            <p className={a.count}>{times(acc.inCount, "gift", "gifts")}</p>
            <ul className={a.parts}>
              {acc.inByHead.map((x) => (
                <li key={x.key}>
                  <span>{headName(x.key)}</span>
                  <b>{inr(x.paise)}</b>
                </li>
              ))}
            </ul>
          </div>
          <div className={`${a.side} ${a.outSide}`}>
            <h2>Given out</h2>
            <p className={a.sum}>{inr(acc.outTotal)}</p>
            <span
              className={a.bar}
              style={
                {
                  "--w": `${(acc.outTotal / most) * 100}%`,
                } as React.CSSProperties
              }
            />
            <p className={a.count}>
              {acc.outCount ? times(acc.outCount, "payment", "payments") : "Nothing given out yet this year"}
            </p>
            <ul className={a.parts}>
              {acc.outByPurpose.map((x) => (
                <li key={x.key}>
                  <span>{purposeName(x.key)}</span>
                  <b>{inr(x.paise)}</b>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <h2 className={a.h2}>Month by month</h2>
        {rows.length === 0 ? (
          <p className={a.empty}>Nothing in this year yet.</p>
        ) : (
          <ol className={a.months}>
            {rows.map(([ym, m]) => (
              <li key={ym}>
                <details>
                  <summary>
                    <span className={a.mName}>{monthName(ym)}</span>
                    <span className={a.mIn}>
                      <small>In</small> {inr(m.in?.paise ?? 0)}
                    </span>
                    <span className={a.mOut}>
                      <small>Out</small> {inr(m.out?.paise ?? 0)}
                    </span>
                  </summary>
                  <div className={a.mBody}>
                    {m.in && (
                      <ul>
                        {m.in.parts.map((x) => (
                          <li key={`i-${x.key}`}>
                            <span>
                              {headName(x.key)} <small>· {times(x.count, "gift", "gifts")}</small>
                            </span>
                            <b className={a.inText}>{inr(x.paise)}</b>
                          </li>
                        ))}
                      </ul>
                    )}
                    {m.out && (
                      <ul>
                        {m.out.parts.map((x) => (
                          <li key={`o-${x.key}`}>
                            <span>
                              {purposeName(x.key)} <small>· {times(x.count, "payment", "payments")}</small>
                            </span>
                            <b className={a.outText}>{inr(x.paise)}</b>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </details>
              </li>
            ))}
          </ol>
        )}

        <p className={a.foot}>
          From the Society&rsquo;s own books, kept by the committee. Questions about the account? Ask any committee
          member.
        </p>
      </main>
    </>
  );
}
