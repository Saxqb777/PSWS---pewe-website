import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { currentUser, hasAnyone, homePath, isDemo, NEXT_OK } from "@/lib/erp/auth";
import { portalOn } from "@/lib/erp/flags";
import { listPortalMembers } from "@/lib/erp/portal";
import { ErpForm, Field, Submit } from "@/components/erp/form";
import { Door } from "@/components/site/door";
import styles from "@/components/erp/erp.module.css";
import p from "@/components/erp/portal.module.css";
import pewe from "@/components/pewe/pewe.module.css";
import d from "@/components/site/door.module.css";
import { demoAs, signIn } from "../actions";
import { DemoTour } from "@/components/erp/demo-tour";
import { getAccountant } from "@/lib/erp/control";
import { googleOn } from "@/lib/erp/google";
import { GoogleButton, GOOGLE_SAYS } from "@/components/erp/google-button";
import g from "@/components/erp/google.module.css";

export const metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ first?: string; next?: string; google?: string }> }) {
  // made fresh for every visit, never once at build time
  await connection();
  const demo = await isDemo();
  // in the demo, anyone can come back here to be someone else
  if (!demo && (await currentUser())) redirect(homePath());
  const sp = await searchParams;
  const first = sp.first === "1";
  // where the person was going, when a link from WhatsApp brought them here
  const next = sp.next && NEXT_OK.test(sp.next) ? sp.next : "";
  const empty = !(await hasAnyone());
  const portal = portalOn();
  const samples = demo ? (await listPortalMembers()).filter((m) => m.active) : [];
  const accountant = demo ? await getAccountant() : null;
  // Google sign-in: the committee with the Gmail the office has for them, and members who see the Pewe account
  const google = googleOn() && !demo;
  const googleSays = sp.google ? GOOGLE_SAYS[sp.google] : null;

  return (
    <Door
      eyebrow={portal ? "My PSWS · Members' sign in" : "PSWS Office · Committee sign in"}
      title={
        portal ? (
          <>
            My PSWS: <em>your own page in the Society&rsquo;s book.</em>
          </>
        ) : (
          <>
            The office. <em>For the committee.</em>
          </>
        )
      }
      plate={
        <>
          {demo && (
            <section style={{ marginBottom: 20 }}>
              <p className={d.banner}>
                This is the demo: sample people and sample money. Tap a person to see the portal as them.
              </p>
              {(
                [
                  // in the order the posts were given: President first
                  ["The committee", samples.filter((m) => m.role !== "member").sort((a, b) => a.id - b.id)],
                  ["Members", samples.filter((m) => m.role === "member")],
                ] as const
              ).map(([group, list]) => (
                <div key={group} className={p.who}>
                  <p className={styles.label} style={{ margin: "8px 0 0" }}>
                    {group}
                  </p>
                  {list.map((m) => (
                    <form key={m.id} action={demoAs}>
                      <input type="hidden" name="id" value={m.id} />
                      <button type="submit" className={p.whoBtn}>
                        <span>
                          {m.name}
                          <small>{m.role === "member" ? "Member" : (m.post ?? "Committee")}</small>
                        </span>
                        <span>{m.member_no}</span>
                      </button>
                    </form>
                  ))}
                </div>
              ))}
              {accountant && (
                <div className={p.who}>
                  <p className={styles.label} style={{ margin: "8px 0 0" }}>
                    The money
                  </p>
                  <form action={demoAs}>
                    <input type="hidden" name="id" value={accountant.id} />
                    <input type="hidden" name="next" value="/erp/portal" />
                    <button type="submit" className={p.whoBtn}>
                      <span>
                        PSWS Accountant
                        <small>
                          The bank and every receipt{accountant.holder_name ? `, held by ${accountant.holder_name}` : ""}
                        </small>
                      </span>
                    </button>
                  </form>
                </div>
              )}
            </section>
          )}

          {empty ? (
            <p className={d.banner}>
              Nobody has been given access yet. The first admin starts the office with the setup code.{" "}
              <Link href="/erp/setup">Set up the office</Link>
            </p>
          ) : (
            <>
              <nav className={d.tabs} aria-label="Sign in">
                <Link href="/erp/login" aria-current={first ? undefined : "page"}>
                  Sign in
                </Link>
                <Link href="/erp/login?first=1" aria-current={first ? "page" : undefined}>
                  First time here
                </Link>
              </nav>
              {first ? (
                <p className={d.note}>
                  For your first sign-in, ask the General Secretary or an admin for your own link. It comes on WhatsApp
                  and lets you choose your password. (Pehli baar ke liye office se apna link maangiye.)
                </p>
              ) : (
                <>
                  {googleSays && (
                    <p className={g.msg} role="alert">
                      {googleSays}
                    </p>
                  )}
                  {google && (
                    <>
                      <GoogleButton next={next || undefined} />
                      <p className={g.or}>or with your mobile number and password</p>
                    </>
                  )}
                  <ErpForm action={signIn} className={d.form}>
                    {next && <input type="hidden" name="next" value={next} />}
                    <Field
                      label={portal ? "PSWS number or mobile number" : "Mobile number"}
                      hint={portal ? "E.g. PSWS-48213" : "From abroad, start with +"}
                      name="phone"
                    >
                      <input
                        name="phone"
                        type={portal ? "text" : "tel"}
                        inputMode={portal ? "text" : "tel"}
                        autoCapitalize={portal ? "characters" : undefined}
                        autoComplete="username"
                        placeholder={portal ? "PSWS-48213" : "98123 45678"}
                      />
                    </Field>
                    <Field label="Password" name="password">
                      <input name="password" type="password" autoComplete="current-password" />
                    </Field>
                    <Submit>Sign in</Submit>
                  </ErpForm>
                </>
              )}
            </>
          )}

          <p className={d.small}>Forgot your password? Ask the General Secretary to send you a new link.</p>
          {demo && <DemoTour />}
        </>
      }
    >
      {portal ? (
        <>
          <p className={pewe.text}>
            Every member of the Pewe Social Welfare Society has a PSWS number and a page of their own: what you gave
            and your receipts, the appeals, the office&rsquo;s notices and the committee&rsquo;s minutes.
          </p>
          <dl className={pewe.facts}>
            <div>
              <dt>Sign in with</dt>
              <dd>Your PSWS number or mobile number, and your password</dd>
            </div>
            <div>
              <dt>First time</dt>
              <dd>The one-time link from the office, or First time here</dd>
            </div>
            <div>
              <dt>Forgot the password</dt>
              <dd>Ask the General Secretary for a new link</dd>
            </div>
            <div>
              <dt>Not a member yet</dt>
              <dd>
                <a className={pewe.inlineLink} href="/members">
                  How to join →
                </a>
              </dd>
            </div>
          </dl>
        </>
      ) : (
        <p className={pewe.text}>For the committee of the Pewe Social Welfare Society.</p>
      )}
    </Door>
  );
}
