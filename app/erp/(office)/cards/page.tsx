import { requireUser } from "@/lib/erp/auth";
import { cardsForOffice, type Card } from "@/lib/erp/cards";
import { ErpForm, Field, Submit } from "@/components/erp/form";
import { PageHead } from "@/components/erp/ui";
import { showMobile } from "@/lib/board";
import { wadiName } from "@/lib/wadis";
import { socialOf } from "@/lib/socials";
import { GREETING, LIVE_URL } from "@/lib/site";
import { CopyLink } from "@/components/erp/copy-link";
import { decideCardAction } from "./actions";
import { CardPinButton } from "@/components/erp/card-pin";
import styles from "@/components/erp/erp.module.css";

export const metadata = { title: "Pewe cards" };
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
        {showMobile(c.phone)}
        {c.whatsapp ? ` · WhatsApp ${showMobile(c.whatsapp)}` : ""}
        {c.email ? ` · ${c.email}` : ""}
        <br />
        {wadiName(c.wadi, "en")}
        {c.city ? ` · lives in ${c.city}` : ""} · <span className={styles.muted}>asked {when(c.created_at)}</span>
      </p>
      {/* a big button to ring them, not a small link */}
      <div className={styles.actions} style={{ marginTop: 8 }}>
        <a href={`tel:+${c.phone}`} className={styles.btnQuiet}>
          Ring {showMobile(c.phone)}
        </a>
      </div>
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
        title="Pewe cards"
        sub="People of Pewe ask for a PSWS business card on the website. Check they are from Pewe (the family they name), then make the card: it gets its own link, and a button sends it to them on WhatsApp. Only made cards open."
      />
      <section style={{ marginTop: 20 }}>
        {/* the count in its own element, so the language switch can still match the heading */}
        <h2 className={styles.h2}>
          <span>
            Waiting to be checked <span className={styles.muted}>({waiting.length})</span>
          </span>
        </h2>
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
        <h2 className={styles.h2}>
          <span>
            Cards made <span className={styles.muted}>({made.length})</span>
          </span>
        </h2>
        {made.length ? (
          <ul style={{ padding: 0 }}>
            {made.map((c) => {
              const url = `${LIVE_URL}/card/${c.code}`;
              const fresh = c.decided_at && Date.now() - new Date(c.decided_at).getTime() < 30 * 60 * 1000;
              return (
                <li key={c.id} className={styles.card} style={{ listStyle: "none", marginBottom: 12 }}>
                  <div className={styles.itemHead}>
                    {/* the whole name opens the card: on a phone that is where a finger goes */}
                    <a href={`/card/${c.code}`} target="_blank" rel="noopener noreferrer" style={{ display: "block", minWidth: 0, color: "inherit", textDecoration: "none" }}>
                      <b style={{ fontSize: 17 }}>{c.name}</b>
                      {fresh && <span className={styles.tag} style={{ marginLeft: 8 }}>Just made</span>}
                      <br />
                      <small className={styles.muted}>{[c.title, wadiName(c.wadi, "en")].filter(Boolean).join(" · ")}</small>
                      <br />
                      <small className={styles.muted}>
                        {c.decided_at ? `${when(c.decided_at)} · ` : ""}by {c.decided_by_name ?? "the office"}
                      </small>
                    </a>
                    {/* the rare, risky things sit behind the three dots */}
                    <details className={styles.moreMenu}>
                      <summary aria-label={`More for ${c.name}`}>⋯</summary>
                      <div className={styles.moreList}>
                        <ErpForm action={decideCardAction} confirm={`Take down ${c.name}'s card? Its link will stop opening.`}>
                          <input type="hidden" name="id" value={c.id} />
                          <button type="submit" name="to" value="removed" className={styles.btnDanger}>
                            Take down card
                          </button>
                        </ErpForm>
                      </div>
                    </details>
                  </div>
                  <div className={styles.acts}>
                    <a
                      className={styles.btn}
                      href={`https://wa.me/${(c.whatsapp ?? c.phone).replace(/\D/g, "")}?text=${encodeURIComponent(`${GREETING}\n\nYour PSWS business card:\n${url}`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Send to {c.name.split(" ")[0]} on WhatsApp
                    </a>
                    <div className={styles.actsRow}>
                      <a className={styles.btnQuiet} href={`/card/${c.code}`} target="_blank" rel="noopener noreferrer">
                        Open
                      </a>
                      <CopyLink text={url} className={styles.btnQuiet} label="Copy link" />
                      <a className={styles.btnQuiet} href={`https://wa.me/?text=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer">
                        Send to other
                      </a>
                    </div>
                    <CardPinButton id={c.id} name={c.name} phone={c.whatsapp ?? c.phone} hasPin={c.has_pin} />
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className={styles.muted}>None yet.</p>
        )}
      </section>
    </>
  );
}
