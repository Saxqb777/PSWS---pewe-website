import { redirect } from "next/navigation";
import { connection } from "next/server";
import { SiteQr } from "@/components/erp/site-qr";
import { googleOn, heldForJoin } from "@/lib/erp/google";
import { currentReader } from "@/lib/erp/readers";
import { ErpForm, Field, Submit } from "@/components/erp/form";
import { CountryPhone, PlaceInput } from "@/components/erp/country-phone";
import { GoogleButton } from "@/components/erp/google-button";
import { Door } from "@/components/site/door";
import pewe from "@/components/pewe/pewe.module.css";
import d from "@/components/site/door.module.css";
import g from "@/components/erp/google.module.css";
import { askToJoin } from "./actions";
import { LIVE } from "@/lib/palette";

export const metadata = { title: "Ask to see the Pewe account" };
export const viewport = { themeColor: LIVE.cream };

const SAID: Record<string, { ok: boolean; text: string }> = {
  waiting: {
    ok: true,
    text: "Thank you. Your request is with the Management. Once one of them says yes, open this page again and sign in with Google: the Pewe account opens. (Management ke haan ke baad dobara Google se sign in kijiye.)",
  },
  declined: {
    ok: false,
    text: "The Management has not given this Google account a view of the Pewe account. If you think this is a mistake, please speak to a Management member.",
  },
  removed: {
    ok: false,
    text: "This Google account can no longer see the Pewe account. If you think this is a mistake, please speak to a Management member.",
  },
};

/** A member, back from Google for the first time, says who they are; the committee decides. */
export default async function JoinPage({ searchParams }: { searchParams: Promise<{ s?: string }> }) {
  await connection();
  if (await currentReader()) redirect("/erp/pewe");
  const said = SAID[(await searchParams).s ?? ""];
  const held = said ? null : await heldForJoin();

  return (
    <Door
      head={{
        lang: "en",
        title: "Ask to see",
        em: "the Pewe account",
        lede: "For members of the Society. Tell the Management who you are; one of them says yes.",
        kicker: "My PSWS",
        icon: "members",
      }}
      plate={
        said ? (
          <>
            <p className={`${g.msg} ${said.ok ? g.ok : ""}`} role="status">
              {said.text}
            </p>
            {said.ok && googleOn() && <GoogleButton next="/erp/pewe" label="Check again with Google" />}
          </>
        ) : held ? (
          <ErpForm action={askToJoin} className={d.form}>
            <p className={d.note}>
              Signed in with Google as <b>{held.email}</b>. Tell the Management who you are; they will say yes or no.
            </p>
            <Field label="Your full name" hint="As the Management knows you" name="name">
              <input name="name" autoComplete="name" maxLength={60} defaultValue={held.name} required />
            </Field>
            <Field
              label="Your mobile number"
              hint="Pick the country, then the number. Only the Management sees it."
              name="phone"
            >
              <CountryPhone required />
            </Field>
            <Field label="Where you live now" hint="A town or city, e.g. Pewe, Mumbai, Abu Dhabi" name="lives_in">
              <PlaceInput name="lives_in" required />
            </Field>
            <Submit busy="Sending…">Ask the committee</Submit>
          </ErpForm>
        ) : googleOn() ? (
          <>
            <p className={d.note}>Sign in with your Google account (Gmail). No password to remember.</p>
            <GoogleButton next="/erp/pewe" />
          </>
        ) : (
          <p className={d.note}>Google sign-in is not switched on yet. Please check again later.</p>
        )
      }
    >
      <dl className={pewe.facts}>
        <div>
          <dt>Sign in with</dt>
          <dd>Your Google account (Gmail)</dd>
        </div>
        <div>
          <dt>The first time</dt>
          <dd>Give your name, mobile and town; one of the Management says yes</dd>
        </div>
        <div>
          <dt>What you see</dt>
          <dd>The balance, money received and money given out</dd>
        </div>
      </dl>
      <p className={d.small}>
        <a href="/erp/login">Back to sign in</a>
      </p>
      <SiteQr />
    </Door>
  );
}
