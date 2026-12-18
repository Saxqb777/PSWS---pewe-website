import { readInvite } from "@/lib/erp/auth";
import { ErpForm, Field, Submit } from "@/components/erp/form";
import { Door } from "@/components/site/door";
import pewe from "@/components/pewe/pewe.module.css";
import d from "@/components/site/door.module.css";
import { setPassword } from "../actions";
import { LIVE } from "@/lib/palette";

export const metadata = { title: "Set your password" };
export const viewport = { themeColor: LIVE.cream };

/** Where the WhatsApp link lands: the person sets their own password. */
export default async function WelcomePage({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  const { t = "" } = await searchParams;
  const invite = await readInvite(String(t));

  if (!invite) {
    return (
      <Door head={{ lang: "en", title: "This link has", em: "run out", kicker: "My PSWS", icon: "members" }}
        plate={
          <>
            <p className={pewe.text} style={{ marginTop: 0 }}>
              A link works once, for 7 days. Ask the General Secretary or an admin to send you a new one on WhatsApp.
            </p>
            <a className={pewe.primary} href="/erp/login" style={{ marginTop: 18 }}>
              Go to sign in
            </a>
          </>
        }
      >
        <p className={pewe.text}>
          Already set your password? Sign in with your mobile number, or your PSWS number, and the password you chose.
        </p>
      </Door>
    );
  }

  const who = invite.accountant ? (invite.holder ?? "Accountant") : invite.name;
  return (
    <Door
      head={{
        lang: "en",
        title: `Welcome, ${who}.`,
        em: "Choose your password",
        kicker: invite.accountant ? "PSWS Office · The Accountant" : "My PSWS",
        icon: "members",
      }}
      plate={
        <>
          <ErpForm action={setPassword} className={d.form}>
            <input type="hidden" name="token" value={String(t)} />
            <Field label="New password" hint="Kam se kam 8 akshar" name="password">
              <input name="password" type="password" autoComplete="new-password" />
            </Field>
            <Field label="The same password again" hint="Dobara" name="again">
              <input name="again" type="password" autoComplete="new-password" />
            </Field>
            <Submit>{invite.accountant ? "Save and open the office" : "Save and open my PSWS"}</Submit>
          </ErpForm>
          <p className={d.small}>
            {invite.accountant
              ? "From now on, to work as the Accountant, sign in with the word accountant and this password."
              : "From now on you sign in with your mobile number and this password."}
          </p>
        </>
      }
    >
      <p className={pewe.text}>
        {invite.accountant
          ? "You are the PSWS Accountant: the bank and every receipt. Choose the Accountant's password. Only you will know it."
          : "Only you will know it. Your page shows what you gave and your receipts, the appeals, the office's notices and the Management's minutes."}
      </p>
      <dl className={pewe.facts}>
        <div>
          <dt>This link</dt>
          <dd>Works once, for 7 days</dd>
        </div>
        <div>
          <dt>Your password</dt>
          <dd>At least 8 characters. Nobody at the office can see it</dd>
        </div>
        <div>
          <dt>Forgot it later</dt>
          <dd>Ask the General Secretary for a new link</dd>
        </div>
      </dl>
    </Door>
  );
}
