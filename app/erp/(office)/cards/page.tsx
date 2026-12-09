import { requireUser } from "@/lib/erp/auth";
import { cardsForOffice, type Card } from "@/lib/erp/cards";
import { ErpForm, Field, Submit } from "@/components/erp/form";
import { PageHead } from "@/components/erp/ui";
import { showIndian } from "@/lib/board";
import { wadiName } from "@/lib/wadis";
import { socialOf } from "@/lib/socials";
import { GREETING, LIVE_URL } from "@/lib/site";
import { decideCardAction } from "./actions";
import styles from "@/components/erp/erp.module.css";

export const metadata = { title: "Business cards" };
export const dynamic = "force-dynamic";

const when = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });

function Waiting({ c }: { c: Card }) {
  return (
    <li className={styles.card} style={{ listStyle: "none", marginBottom: 12 }}>
      <p style={{ margin: 0 }}>
        <b style={{ fontSize: 18 }}>{c.name}</b>
        {c.name_mr ? ` · ${c.name_mr}` : ""}
        <br />
        {[c.title, c.business].filter(Boolean).join(" · ")}
        <br />
        {c.socials.length > 0 && (
          <>
            {c.socials.map((x) => `${socialOf(x.kind)!.name} ${socialOf(x.kind)!.show(x.handle)}`).join(" · ")}
            <br />
          </>
        )}
        <a href={`tel:+${c.phone}`}>{showIndian(c.phone)}</a>
        {c.whatsapp ? ` · WhatsApp ${showIndian(c.whatsapp)}` : ""}
        {c.email ? ` · ${c.email}` : ""}
        <br />
        {wadiName(c.wadi, "en")}
        {c.city ? ` · lives in ${c.city}` : ""} · <span className={styles.muted}>asked {when(c.created_at)}</span>
      </p>
      <p style={{ margin: "8px 0" }}>
        <span className={styles.muted}>Whose family (only for checking):</span> <b>{c.note}</b>
      </p>
      <ErpForm action={decideCardAction}>
        <input type="hidden" name="id" value={c.id} />
        <p style={{ margin: 0 }} className={styles.muted}>
          The Marathi side, written from their English. Correct it if anything is wrong.
        </p>
        <Field label="Name in Marathi" name="name_mr">
          <input name="name_mr" lang="mr" maxLength={60} defaultValue={c.name_mr ?? ""} />
        </Field>
        {c.title && (
          <Field label="Work in Marathi" name="title_mr">
            <input name="title_mr" lang="mr" maxLength={60} defaultValue={c.title_mr ?? ""} />
          </Field>
        )}
        {c.business && (
          <Field label="Company in Marathi" name="business_mr">
            <input name="business_mr" lang="mr" maxLength={60} defaultValue={c.business_mr ?? ""} />
          </Field>
        )}
        <Field label="Note (only if you say no)" name="note" wide>
          <input name="note" maxLength={200} />
        </Field>
        <Submit name="to" value="made">
          They are from Pewe: make the card
        </Submit>
        <Submit quiet name="to" value="declined">
          Do not make
        </Submit>
      </ErpForm>
    </li>
  );
}

/** PSWS business cards: asked for on the website, made here once a committee member has checked the person is from Pewe. */
export default async function CardsOfficePage() {
  await requireUser("editor");
  const all = await cardsForOffice();
  const waiting = all.filter((c) => c.status === "waiting");
  const made = all.filter((c) => c.status === "made");
  return (
    <>
      <PageHead
        title="Business cards"
        sub="People of Pewe ask for a PSWS business card on the website. Check they are from Pewe (the family they name), then make the card: it gets its own link, and a button sends it to them on WhatsApp. Only made cards open."
      />
      <section style={{ marginTop: 20 }}>
        <h2 className={styles.h2}>Waiting to be checked ({waiting.length})</h2>
        {waiting.length ? (
          <ul style={{ padding: 0 }}>
            {waiting.map((c) => (
              <Waiting key={c.id} c={c} />
            ))}
          </ul>
        ) : (
          <p className={styles.muted}>Nothing waiting.</p>
        )}
      </section>
      <section style={{ marginTop: 28 }}>
        <h2 className={styles.h2}>Cards made ({made.length})</h2>
        {made.length ? (
          <div style={{ overflowX: "auto" }}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Card</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {made.map((c) => {
                  const url = `${LIVE_URL}/card/${c.code}`;
                  return (
                    <tr key={c.id}>
                      <td>
                        <b>{c.name}</b>
                        <br />
                        <small className={styles.muted}>
                          {[c.title, wadiName(c.wadi, "en")].filter(Boolean).join(" · ")} · made by {c.decided_by_name ?? "the office"}
                        </small>
                      </td>
                      <td>
                        <a href={`/card/${c.code}`} target="_blank" rel="noopener noreferrer">
                          Open the card
                        </a>
                        <br />
                        <a
                          href={`https://wa.me/${c.whatsapp ?? c.phone}?text=${encodeURIComponent(`${GREETING}\n\nYour PSWS business card:\n${url}`)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Send the link on WhatsApp
                        </a>
                      </td>
                      <td style={{ minWidth: 150 }}>
                        <ErpForm action={decideCardAction} confirm={`Take down ${c.name}'s card? Its link will stop opening.`}>
                          <input type="hidden" name="id" value={c.id} />
                          <Submit quiet name="to" value="removed">
                            Take down
                          </Submit>
                        </ErpForm>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className={styles.muted}>None yet.</p>
        )}
      </section>
    </>
  );
}
