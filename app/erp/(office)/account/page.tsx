import { OWNER_PHONE, requireUser } from "@/lib/erp/auth";
import { canDo, handlesMoney, showPhone } from "@/lib/erp/labels";
import { ErpForm, Field, Submit } from "@/components/erp/form";
import { Facts, PageHead } from "@/components/erp/ui";
import styles from "@/components/erp/erp.module.css";
import p from "@/components/erp/portal.module.css";
import { pushPublicKey } from "@/lib/erp/push";
import { NotifyHere } from "./notify-here";
import { changeMyPassword, signOut } from "../../actions";

export const metadata = { title: "My account" };

export default async function AccountPage() {
  const u = await requireUser();
  return (
    <>
      <PageHead title="My account" />
      <div className={styles.card}>
        <Facts
          items={[
            ["Name", u.name],
            ["Post", u.post],
            ["Mobile", showPhone(u.phone)],
          ]}
        />
      </div>

      {u.phone === OWNER_PHONE ? (
        <p className={styles.p} style={{ marginTop: 20 }}>
          You sign in with your private link, so there is no password to change. Keep the link to yourself.
        </p>
      ) : (
        <>
          <h2 className={styles.h2}>Change my password</h2>
          <ErpForm action={changeMyPassword} resetOnDone>
            <div className={styles.grid}>
              <Field label="Current password" name="current" wide>
                <input name="current" type="password" autoComplete="current-password" />
              </Field>
              <Field label="New password" hint="Kam se kam 8 akshar" name="password">
                <input name="password" type="password" autoComplete="new-password" />
              </Field>
              <Field label="The new one again" name="again">
                <input name="again" type="password" autoComplete="new-password" />
              </Field>
            </div>
            <div className={styles.actions}>
              <Submit>Change my password</Submit>
            </div>
          </ErpForm>
        </>
      )}

      {/* as on Ghar: the office's notifications go to those who act on them */}
      {canDo(u.role, "editor") && (
        <>
          <h2 className={styles.h2}>Phone notifications</h2>
          <p className={styles.p}>
            A word on this phone when something needs you. If no button shows here, this phone cannot take them, or they are
            blocked in the phone&apos;s settings for this site.
          </p>
          <NotifyHere
            className={p.install}
            button={styles.btn}
            publicKey={pushPublicKey()}
            line={
              handlesMoney(u)
                ? "A word when a member says they paid, or a change needs your approval."
                : "A word when an ask or a change needs your approval, or a member writes in."
            }
          />
        </>
      )}

      <h2 className={styles.h2}>Sign out</h2>
      <p className={styles.p}>On a shared phone or computer, sign out when you are done.</p>
      <form action={signOut}>
        <button type="submit" className={styles.btnQuiet}>
          Sign out
        </button>
      </form>
    </>
  );
}
