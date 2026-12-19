import Link from "next/link";
import { redirect } from "next/navigation";
import { SiteQr } from "@/components/erp/site-qr";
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
import { currentReader } from "@/lib/erp/readers";
import { GoogleButton, GOOGLE_SAYS } from "@/components/erp/google-button";
import g from "@/components/erp/google.module.css";
import { WhatsAppChooser } from "@/components/site/whatsapp-chooser";
import { officeContacts } from "@/lib/erp/contacts";
import { GREETING } from "@/components/site/contact-links";
import { LIVE } from "@/lib/palette";

export const metadata = { title: "Sign in" };
export const viewport = { themeColor: LIVE.cream };

/** The sign-in steps. Google is told about only when its button is on the page. */
const guide = (google: boolean, portal: boolean) => ({
  title: "How to sign in",
  steps: google
    ? [
        "Members of the Society: tap Sign in with Google and choose your Gmail.",
        "The first time, give your name, mobile number and town. A Management member says yes; then sign in with Google again and the Pewe account opens.",
        "Committee: sign in with your mobile number and password, or with Google if the office has your Gmail.",
        "First time in the office, or forgot your password? Ask the General Secretary for your own link on WhatsApp.",
      ]
    : [
        ...(portal ? ["Members: sign in with your PSWS number and password."] : []),
        "Committee: sign in with your mobile number and password.",
        "First time, or forgot your password? Ask the General Secretary for your own link on WhatsApp.",
      ],
});

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; google?: string }> }) {
  // made fresh for every visit, never once at build time
  await connection();
  const demo = await isDemo();
  // in the demo, anyone can come back here to be someone else
  if (!demo && (await currentUser())) redirect(homePath());
  // a member already signed in with Google goes straight to the Pewe account
  if (!demo && (await currentReader())) redirect("/erp/pewe");
  const sp = await searchParams;
  // where the person was going, when a link from WhatsApp brought them here
  const next = sp.next && NEXT_OK.test(sp.next) ? sp.next : "";
  const empty = !(await hasAnyone());
  const portal = portalOn();
  const samples = demo ? (await listPortalMembers()).filter((m) => m.active) : [];
  const accountant = demo ? await getAccountant() : null;
  // Google sign-in: the committee with the Gmail the office has for them, and members who see the Pewe account
  const google = googleOn() && !demo;
  const googleSays = sp.google ? GOOGLE_SAYS[sp.google] : null;
  const contacts = officeContacts();

  return (
    <Door
      head={{
        lang: "en",
        title: "Sign in",
        em: "members and Management",
        lede: google
          ? "Members see the Pewe account with Google. The Management opens the office."
          : portal
            ? "Members: sign in with your PSWS number and password. The Management opens the office."
            : "The Management opens the office.",
        guide: guide(google, portal),
        kicker: "My PSWS",
        icon: "members",
      }}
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
                  ["The Management", samples.filter((m) => m.role !== "member").sort((a, b) => a.id - b.id)],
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
              {googleSays && (
                <p className={g.msg} role="alert">
                  {googleSays}
                </p>
              )}
              {google && (
                <section className={d.way} aria-labelledby="way-members">
                  <h2 className={d.wayHead} id="way-members">
                    Members
                  </h2>
                  <p className={d.wayText}>Sign in with your Google account (Gmail). No password to remember.</p>
                  <GoogleButton next={next || undefined} />
                  <p className={d.note}>The first time, you tell us who you are and a Management member says yes.</p>
                </section>
              )}
              <section className={`${d.way} ${google ? d.wayNext : ""}`} aria-labelledby="way-committee">
                <h2 className={d.wayHead} id="way-committee">
                  Management
                </h2>
                <p className={d.wayText}>
                  {/* without Google, members sign in here too, with their PSWS number */}
                  {!google && portal ? "Your mobile number or PSWS number, and password." : "Your mobile number and password."}
                </p>
                <ErpForm action={signIn} className={d.form}>
                  {next && <input type="hidden" name="next" value={next} />}
                  <Field
                    label={portal ? "Mobile number or PSWS number" : "Mobile number"}
                    hint="From abroad, start with +"
                    name="phone"
                  >
                    <input
                      name="phone"
                      type={portal ? "text" : "tel"}
                      inputMode={portal ? "text" : "tel"}
                      autoCapitalize={portal ? "characters" : undefined}
                      autoComplete="username"
                      placeholder="98123 45678"
                    />
                  </Field>
                  <Field label="Password" name="password">
                    <input name="password" type="password" autoComplete="current-password" />
                  </Field>
                  <Submit>Sign in</Submit>
                </ErpForm>
              </section>
            </>
          )}

          <p className={d.small}>
            First time in the office, or forgot your password? Ask the General Secretary for your own link on WhatsApp.
            (Pehli baar ya password bhool gaye? Office se apna link maangiye.)
          </p>
          {demo && <DemoTour />}
        </>
      }
    >
      <dl className={pewe.facts}>
        <div>
          <dt>Members see</dt>
          <dd>The Pewe account: what is in it now, the money received and the money given out, month by month. Totals only, no names.</dd>
        </div>
        <div>
          <dt>The first time</dt>
          <dd>
            {google
              ? "Sign in with Google, then give your name, mobile number and town. Once a Management member says yes, sign in with Google again."
              : "Ask the General Secretary for your own link on WhatsApp, and choose your password."}
          </dd>
        </div>
        <div>
          <dt>The committee</dt>
          <dd>
            {google
              ? "Mobile number and password, or Google with the Gmail the office has for you. It opens the office."
              : "Mobile number and password. It opens the office."}
          </dd>
        </div>
      </dl>
      <div className={d.join}>
        <p className={d.joinHead}>Not a member of the Society yet?</p>
        <p className={d.joinText}>
          If you or your family are from Pewe, you can be a member. Message the office with your name, your family&rsquo;s
          house in Pewe and your mobile number.
        </p>
        <WhatsAppChooser
          contacts={contacts}
          label="Message the office on WhatsApp"
          text={`${GREETING}\n\nI would like to become a member of PSWS. Name: ____  House in Pewe: ____  Mobile: ____`}
          className={pewe.secondary}
          itemClass={pewe.secondary}
        />
      </div>
      <SiteQr />
    </Door>
  );
}
