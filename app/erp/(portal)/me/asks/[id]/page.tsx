import Link from "next/link";
import { notFound } from "next/navigation";
import { requireMember } from "@/lib/erp/auth";
import { ASK_YES_NEEDED, askCollectors, getAsk, isPublicKind, memberMaySee, myPledges, pledgeAmount, askVotes } from "@/lib/erp/portal";
import { ASK_KINDS, canDo, inr, oneGiver, showDate, todayIST } from "@/lib/erp/labels";
import { toId } from "@/lib/erp/form-state";
import { AskStatus, H2, PledgeStatus, Raised } from "@/components/erp/portal-ui";
import { AutoRefresh, ShareAsk } from "@/components/erp/portal-client";
import { GiveForm, PhotoForm, PromiseForm } from "@/components/erp/portal-forms";
import { collectionStatus, myPromises } from "@/lib/erp/collection";
import { GiveSwitch } from "@/components/erp/give-switch";
import { AskPhotos } from "@/components/erp/ask-photos";
import { askPhotos } from "@/lib/erp/files";
import { readerOn } from "@/lib/erp/screenshot";
import { PayTo } from "@/components/erp/pay-to";
import styles from "@/components/erp/erp.module.css";
import p from "@/components/erp/portal.module.css";
import { addOwnPhoto, dropOwnPromise, promiseGift, removeOwnPhoto, sendPledge, takeBackAsk } from "../../actions";

export const metadata = { title: "Donate" };
/** reading a payment screenshot takes a few seconds */
export const maxDuration = 30;

export default async function AskPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ sent?: string; gave?: string }>;
}) {
  const raw = (await params).id;
  const u = await requireMember(`/erp/me/asks/${raw}`);
  const id = toId(raw);
  const a = id ? await getAsk(id) : null;
  const office = u.role !== "member" && canDo(u.role, "editor");
  if (!a || !memberMaySee(a, u.id, office)) notFound();
  const sp = await searchParams;
  const [pledges, collectors, photos] = await Promise.all([myPledges(u.id), askCollectors(a.id), askPhotos(a.id)]);
  const asker = a.asked_by === u.id;
  const canAddPhoto = asker && (a.status === "waiting" || a.status === "live" || a.status === "closed");
  const mine = pledges.filter((x) => x.ask_id === a.id);
  const open = a.status === "live" && isPublicKind(a.kind);
  const ended = open && a.closes_on && a.closes_on < todayIST();
  // when the approvers said no, the one who asked reads why
  const noNotes =
    asker && a.status === "declined" ? (await askVotes(a.id)).filter((v) => v.vote === "no" && v.note).map((v) => v.note!) : [];
  // a drive's money: in the bank, being checked, promised; and this member's own promises
  const shown = (a.status === "live" || a.status === "closed") && isPublicKind(a.kind);
  const [status, promises] = shown
    ? await Promise.all([collectionStatus(a.id, a.target_paise), myPromises(u.id, a.id)])
    : [null, []];
  const openPromises = promises
    .filter((x) => x.status === "open")
    .map((x) => ({
      id: x.id,
      label: `${x.giver_name ?? "My commitment"} · ${inr(x.amount_paise)}`,
      giver_name: x.giver_name,
      country: x.country,
      amount_paise: x.amount_paise,
    }));

  return (
    <>
      {open && <AutoRefresh every={5000} />}
      <Link href="/erp/me/asks" className={p.back}>
        ← Donate
      </Link>
      <p className={`${p.askKind} ${a.kind === "zakat" ? p.zakat : ""}`}>
        <span>{ASK_KINDS[a.kind].en}</span>
        <AskStatus a={a} />
      </p>
      <h1 className={p.h1}>{a.title}</h1>
      <p className={styles.note}>
        Put out by {a.asked_by === u.id ? "you" : a.asked_by_name} on {showDate(a.asked_at)}
        {a.closes_on && a.status === "live" ? ` · open until ${showDate(a.closes_on)}` : ""}
      </p>

      {sp.sent && (
        <p className={styles.formDone}>
          {a.kind === "help"
            ? "Sent to the office. You will see here what they decide."
            : `Sent for approval. Once ${ASK_YES_NEEDED} approvers say yes, every member sees it.`}
        </p>
      )}
      {sp.gave && (
        <p className={styles.formDone}>
          Thank you. The PSWS Accountant checks the bank and makes your receipt; then it counts here and goes in your passbook.
        </p>
      )}

      {a.story && <p style={{ whiteSpace: "pre-line" }}>{a.story}</p>}
      {a.asked_by === u.id && a.private_note && (
        <p className={styles.note} style={{ whiteSpace: "pre-line" }}>
          <b>For the office only:</b> {a.private_note}
        </p>
      )}

      {(a.status === "live" || a.status === "closed") && isPublicKind(a.kind) && (
        <div style={{ margin: "18px 0 6px" }}>
          <Raised a={a} />
        </div>
      )}
      {status && (
        <p className={styles.note} style={{ marginTop: 6 }}>
          In the bank {inr(status.inBank)} · being checked {inr(status.checking)} · committed {inr(status.promised)} ·{" "}
          <Link href={`/erp/collection/${a.id}`}>Collection status</Link>
        </p>
      )}

      {collectors.length > 0 && isPublicKind(a.kind) && (
        <>
          <H2>Collected by</H2>
          <ul className={p.items}>
            {collectors.map((c) => (
              <li key={c.name}>
                <span className={p.itemTitle}>{c.name}</span>
                <span className={p.itemAmt}>{inr(c.amount_paise)}</span>
                {c.people > 0 && (
                  <span className={p.itemMeta}>
                    From {c.people === 1 ? "1 person" : `${c.people} people`}
                    {c.names.length > 0 && `: ${c.names.join(", ")}`}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </>
      )}

      {a.status === "waiting" && (
        <div className={`${styles.banner} ${styles.bannerWarn}`}>
          <p style={{ margin: 0 }}>
            <b>
              Waiting for approval: {a.yes} of {ASK_YES_NEEDED} approvers said yes
            </b>
            {a.no ? `, ${a.no} said no` : ""}.
          </p>
          {a.asked_by === u.id && (
            <form action={takeBackAsk.bind(null, a.id)} style={{ marginTop: 10 }}>
              <button type="submit" className={styles.btnQuiet}>
                Take it back
              </button>
            </form>
          )}
        </div>
      )}
      {a.status === "live" && a.kind === "help" && (
        <p className={styles.formDone}>Accepted by the approvers. The office will be in touch about the help.</p>
      )}
      {a.status === "declined" && (
        <div className={`${styles.banner} ${styles.bannerWarn}`}>
          <p style={{ margin: 0 }}>The approvers did not approve this.</p>
          {noNotes.length > 0 && (
            <ul style={{ margin: "8px 0 0", paddingLeft: 18 }}>
              {noNotes.map((n, i) => (
                <li key={i}>{n}</li>
              ))}
            </ul>
          )}
        </div>
      )}
      {a.status === "closed" && a.closing_note && (
        <p className={p.done}>
          <b>How the money was spent:</b> {a.closing_note}
        </p>
      )}

      {(photos.length > 0 || canAddPhoto) && (
        <>
          <H2>Photos</H2>
          <AskPhotos
            photos={photos}
            removeFor={(ph) => (ph.uploaded_by === u.id ? removeOwnPhoto.bind(null, a.id, ph.id) : null)}
          />
          {canAddPhoto && <PhotoForm action={addOwnPhoto.bind(null, a.id)} />}
        </>
      )}

      {mine.length > 0 && (
        <>
          <H2>What I sent</H2>
          <ul className={p.items}>
            {mine.map((x) => (
              <li key={x.id}>
                <span className={p.itemTitle}>
                  {showDate(x.sent_on)}
                  {oneGiver(x) ? ` · for ${oneGiver(x)}` : x.collected ? ` · collected${x.people ? ` from ${x.people}` : ""}` : ""}
                  <PledgeStatus status={x.status} />
                </span>
                <span className={p.itemAmt}>{pledgeAmount(x)}</span>
                <span className={p.itemMeta}>
                  {x.receipt_no && x.money_in_id ? (
                    <Link href={`/erp/me/receipt/${x.money_in_id}`}>Receipt {x.receipt_no}</Link>
                  ) : x.check_note ? (
                    `Accountant: ${x.check_note}`
                  ) : (
                    "The Accountant is checking"
                  )}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}

      {promises.length > 0 && (
        <>
          <H2>My commitments</H2>
          <ul className={p.items}>
            {promises.map((x) => (
              <li key={x.id}>
                <span className={p.itemTitle}>{x.giver_name ? `For ${x.giver_name}` : "My commitment"}</span>
                <span className={p.itemAmt}>{inr(x.amount_paise)}</span>
                <span className={p.itemMeta}>
                  {x.status === "open" ? "Committed, not sent yet" : "Sent and recorded"}
                  {x.country ? ` · lives in ${x.country}` : ""}
                  {x.note ? ` · ${x.note}` : ""}
                </span>
                {x.status === "open" && (
                  <details className={p.takeBack}>
                    <summary>Not coming?</summary>
                    <form action={dropOwnPromise.bind(null, a.id, x.id)}>
                      <span>It stops counting as committed.</span>
                      <button type="submit" className={styles.btnQuiet}>
                        Yes, drop it
                      </button>
                    </form>
                  </details>
                )}
              </li>
            ))}
          </ul>
        </>
      )}

      {open && !ended && (
        <>
          <H2>Give to this</H2>
          <GiveSwitch
            sent={
              <>
                <PayTo />
                <GiveForm action={sendPledge.bind(null, a.id)} chooseFund={false} promises={openPromises} reads={readerOn()} />
              </>
            }
            commit={
              <>
                <p className={styles.note} style={{ margin: "12px 0 16px" }}>
                  Money you, or someone you know, will send later. It shows as committed on the collection status until it
                  is sent; then switch to &ldquo;I have sent it&rdquo; and pick it.
                </p>
                <PromiseForm action={promiseGift.bind(null, a.id)} />
              </>
            }
          />
          <H2>Tell others</H2>
          <ShareAsk title={a.title} path={`/erp/me/asks/${a.id}`} />
        </>
      )}
      {ended && <p className={styles.note}>This appeal has ended. The office will close it and say how the money was spent.</p>}
    </>
  );
}
