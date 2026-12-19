import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser, siteOrigin } from "@/lib/erp/auth";
import { getLetter, hasSignature, officePeople, type Letter } from "@/lib/erp/ack";
import { bankDetails } from "@/lib/erp/bank";
import { inr, rupeesInWords, showWhen } from "@/lib/erp/labels";
import { toId, waLink } from "@/lib/erp/form-state";
import { LIVE_URL, SOCIETY } from "@/lib/site";
import { Seal } from "@/components/seal";
import { EStamp } from "@/components/erp/estamp";
import { PrintSheet } from "@/components/erp/print-sheet";
import { ErpForm, Field, Submit } from "@/components/erp/form";
import { SignaturePad } from "@/components/erp/signature-pad";
import { SiteQr } from "@/components/erp/site-qr";
import { approveLetterAction, saveSignatureOnLetter, signLetterAction, withdrawLetterAction } from "../../(office)/ack/actions";
import "@/app/minutes/minutes.css";
import "./letter.css";
import d from "@/components/erp/docs.module.css";

export const metadata = { title: "Letter", robots: { index: false, follow: false, nocache: true } };
export const dynamic = "force-dynamic";

const LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const longDate = (d: string) => `${Number(d.slice(8, 10))} ${LONG[Number(d.slice(5, 7)) - 1]} ${d.slice(0, 4)}`;
/** 20000.00 → "Rs.20,000/-", as banks write it */
const rs = (paise: number) => `Rs.${inr(paise).replace("₹", "")}${paise % 100 ? "" : "/-"}`;

const STAGE: Record<Letter["status"], string> = {
  waiting: "Draft · waiting for approval",
  approved: "Approved · waiting for signatures",
  signed: "",
  declined: "Not approved",
  withdrawn: "Taken back",
};

/** A time on the signing record, always in India's time. */
const ist = (t: string) => `${showWhen(t)} IST`;

/** One line of the signing record: who did what, and when. `yes` colours it: green for a yes, red for a no. */
type Done = { what: string; yes?: boolean; note?: string | null; name: string; post: string | null; at: string };

/**
 * The signing record at the end of the letter, printed with it: who made it,
 * who approved, who signed and when the stamp went on, from the letter's own
 * marks. Signatures are only ever the picture each person gave; never a typed name.
 */
function SigningRecord({ l, postOf }: { l: Letter; postOf: (id: number) => string | null }) {
  const done: Done[] = [
    { what: "Made", name: l.made_by_name ?? "The office", post: l.made_by ? postOf(l.made_by) : null, at: l.made_at },
    ...l.marks.map((m) => ({
      what: m.step === "sign" ? "Signed" : m.vote === "yes" ? "Approved" : "Did not approve",
      yes: m.step === "sign" || m.vote === "yes",
      note: m.step === "approve" && m.vote === "no" ? m.note : null,
      name: m.name,
      post: m.post ?? postOf(m.user_id),
      at: m.at,
    })),
    ...(l.status === "signed" && l.signed_at ? [{ what: "E-stamped", name: `${SOCIETY.shortName} stamp · complete`, post: null, at: l.signed_at }] : []),
  ];
  return (
    <div className={d.recordRow}>
      <section className={d.record} aria-label="Signing record">
        <div className={d.recordHead}>
          <span className={d.recordTitle}>Signing record</span>
          <span className={d.recordRef}>Ref. No. {l.no}</span>
        </div>
        <table className={d.recordTable}>
          <thead>
            <tr>
              <th>What</th>
              <th>Name</th>
              <th className={d.recordPost}>Post</th>
              <th>Date and time</th>
            </tr>
          </thead>
          <tbody>
            {done.map((r, i) => (
              <tr key={i}>
                <td className={`${d.recordDid} ${r.yes === true ? d.didYes : r.yes === false ? d.didNo : ""}`}>
                  {r.what}
                  {r.note && <small className={d.recordWhy}>“{r.note}”</small>}
                </td>
                <td className={d.recordWho}>
                  {r.name}
                  {r.post && <small>{r.post}</small>}
                </td>
                <td className={d.recordPost}>{r.post ?? "–"}</td>
                <td className={d.recordWhen}>{ist(r.at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className={d.recordNote}>
          Each signature on this letter is that person&apos;s own, drawn or uploaded by them, and put on when they signed. All times are Indian Standard Time.
        </p>
      </section>
      <SiteQr small size={60} id={`letter-qr-${l.id}`} />
    </div>
  );
}

/** The letter on the society's letterhead, as Papa's NEFT letters are laid out. */
function Sheet({
  l,
  accountNo,
  nameOf,
  postOf,
  signHereFor,
}: {
  l: Letter;
  accountNo: string;
  nameOf: (id: number) => string;
  postOf: (id: number) => string | null;
  /** the person viewing, when it is their turn to sign: their slot is marked */
  signHereFor: number | null;
}) {
  const signs = l.marks.filter((m) => m.step === "sign");
  const stage = STAGE[l.status];
  return (
    <div className="lt-sheet">
      {stage && (
        <div className="lt-draft" aria-hidden="true">
          {stage}
        </div>
      )}
      <header className="lt-head">
        <Seal size={74} />
        <div className="lt-head-id">
          <div className="lt-name">{SOCIETY.name.toUpperCase()}</div>
          <div className="lt-name-mr">{SOCIETY.nameMarathi}</div>
          <div className="lt-name-ur" dir="rtl" lang="ur">
            {SOCIETY.nameUrdu}
          </div>
          <div className="lt-reg">REGISTRATION NO. {SOCIETY.registrationNo}</div>
        </div>
        <div className="lt-head-addr">
          {SOCIETY.address.line1}, {SOCIETY.address.line2},
          <br />
          {SOCIETY.address.line3}, {SOCIETY.address.state}
          <br />
          Tel. {SOCIETY.phone}
          <br />
          <b>{LIVE_URL.replace("https://", "www.")}</b>
        </div>
      </header>

      <div className="lt-refrow">
        <span>Ref. No. {l.no}</span>
        <span>DATE : {longDate(l.letter_date)}</span>
      </div>

      <div className="lt-to">
        {l.kind === "neft" && <div>To,</div>}
        {l.to_lines.split("\n").map((line, i) => (
          <div key={i}>{line}</div>
        ))}
      </div>

      {l.kind === "neft" ? (
        <>
          <p className="lt-u">Ref : Current Account No.{accountNo}</p>
          <p className="lt-u">Sub : Fund Transfer through NEFT</p>
          <p>Dear Sir,</p>
          <p>
            We would like to transfer funds through NEFT from our Current Account of {SOCIETY.name} to the Beneficiar{l.payees.length === 1 ? "y" : "ies"} as per the list attached
            along with their Bank Details.
          </p>
          <p>
            Kindly transfer {rs(l.total_paise ?? 0)} (Rupees : {rupeesInWords(l.total_paise ?? 0)}) only. The said amount should be debited from our{" "}
            <span className="lt-ul">Current Account No. {accountNo}</span>.
          </p>
        </>
      ) : (
        <>
          <p className="lt-u">Sub : {l.subject}</p>
          <p>Dear Sir,</p>
          {(l.body ?? "").split(/\n{2,}/).map((para, i) => (
            <p key={i} style={{ whiteSpace: "pre-line" }}>
              {para}
            </p>
          ))}
        </>
      )}
      <p style={{ marginTop: 14 }}>Thanking you.</p>
      <p>Yours truly</p>

      <div className="lt-signs">
        <div className="lt-signs-for">{SOCIETY.nameMarathi}</div>
        <div className="lt-signs-row">
          {/* once signed, only the people who signed; before that, a line for each signatory */}
          {l.signers
            .filter((p) => l.status !== "signed" || signs.some((m) => m.user_id === p.user_id))
            .map((p) => {
              const s = signs.find((m) => m.user_id === p.user_id);
              const here = !s && signHereFor === p.user_id;
              return (
                <div key={p.user_id} className={`lt-sign ${here ? d.signHere : ""}`}>
                  <div className={`lt-sign-ink ${d.signInk}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {s && <img src={`/erp/letter/${l.id}/sig/${s.user_id}`} alt={`Signature of ${s.name}`} />}
                    {here && (
                      <a href="#sign" className={d.signTag}>
                        <span>Sign here</span>
                        <small>Yahan sign karein</small>
                      </a>
                    )}
                  </div>
                  <div className="lt-sign-name">{s?.name ?? nameOf(p.user_id)}</div>
                  {s && <div className="lt-sign-when">e-signed {showWhen(s.at)}</div>}
                </div>
              );
            })}
        </div>
        {l.status === "signed" && (
          <div className="lt-stamp">
            <EStamp size={128} date={l.signed_at ? longDate(new Date(new Date(l.signed_at).getTime() + 330 * 60000).toISOString().slice(0, 10)) : undefined} />
          </div>
        )}
      </div>

      {l.kind === "neft" && (
        <>
          <p className="lt-encl">Encl : Beneficiaries List with Bank Details</p>
          <table className="lt-table">
            <thead>
              <tr>
                <th>Sr. No.</th>
                <th>Account Name</th>
                <th>Bank</th>
                <th>Account No.</th>
                <th>IFSC Code</th>
                <th className="lt-n">Amount</th>
              </tr>
            </thead>
            <tbody>
              {l.payees.map((p, i) => (
                <tr key={i}>
                  <td>{i + 1}.</td>
                  <td>{p.name}</td>
                  <td>
                    {p.bank}
                    {p.branch ? <small>{p.branch}</small> : null}
                  </td>
                  <td className="lt-mono">{p.account_no}</td>
                  <td className="lt-mono">{p.ifsc}</td>
                  <td className="lt-n">{inr(p.amount_paise).replace("₹", "")}</td>
                </tr>
              ))}
              {l.payees.length > 1 && (
                <tr className="lt-total">
                  <td colSpan={5}>Total</td>
                  <td className="lt-n">{inr(l.total_paise ?? 0).replace("₹", "")}</td>
                </tr>
              )}
            </tbody>
          </table>
        </>
      )}

      <SigningRecord l={l} postOf={postOf} />
    </div>
  );
}

/**
 * One letter: the sheet as it will print, and above it what is left to do:
 * approve it, sign it, or take it back. Office only.
 */
export default async function LetterPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ sent?: string }> }) {
  const u = await requireUser();
  const id = toId((await params).id);
  const l = id ? await getLetter(id) : null;
  if (!l) notFound();
  const sent = (await searchParams).sent === "1";
  const [people, iHaveSig] = await Promise.all([officePeople(), hasSignature(u.id)]);
  const nameOf = (pid: number) => people.find((p) => p.id === pid)?.name ?? "Someone";
  const postOf = (pid: number) => people.find((p) => p.id === pid)?.post ?? null;
  const accountNo = bankDetails()?.accountNo ?? "______________";

  const approvals = l.marks.filter((m) => m.step === "approve");
  const signs = l.marks.filter((m) => m.step === "sign");
  const toApprove = l.status === "waiting" && l.approvers.includes(u.id) && !approvals.some((m) => m.user_id === u.id);
  const mySigner = l.signers.find((s) => s.user_id === u.id);
  const toSign = l.status === "approved" && !!mySigner && !signs.some((m) => m.user_id === u.id);
  const mine = l.made_by === u.id && (l.status === "waiting" || l.status === "approved");
  // the letter's link on WhatsApp: to the approvers or signatories while it waits on them, and ready once signed
  const link = `${await siteOrigin()}/erp/letter/${l.id}`;
  const waText =
    l.status === "waiting"
      ? `Please approve PSWS letter ${l.no}: ${link}`
      : l.status === "approved"
        ? `Please sign PSWS letter ${l.no}: ${link}`
        : l.status === "signed"
          ? `PSWS letter ${l.no} is signed and stamped, ready: ${link}`
          : null;

  return (
    <div className="min-wrap">
      <div className="min-bar">
        <div className="min-bar-in">
          <span className="min-bar-id">
            <Seal size={38} />
            <span>
              <span className="min-bar-n">{SOCIETY.name}</span>
              <span className="min-bar-s">Acknowledgement · {l.no}</span>
            </span>
          </span>
          <Link href="/erp/ack" className="min-back">
            ← Acknowledgement
          </Link>
        </div>
      </div>

      <div className="min-head">
        <div>
          <h1 className="min-head-t">{l.kind === "neft" ? `NEFT letter · ${l.total_paise ? inr(l.total_paise) : ""}` : l.subject}</h1>
          <p className="min-head-d">
            {l.no} · {l.status === "signed" ? "Signed and stamped: ready to print" : STAGE[l.status]}
          </p>
        </div>
        <div className="min-tools">
          {l.kind === "neft" && (
            <Link className="lt-tool" href={`/erp/ack/new?again=${l.id}`}>
              Make again
            </Link>
          )}
          {waText && (
            <a className="lt-tool" href={waLink(null, waText)} target="_blank" rel="noopener noreferrer">
              Send on WhatsApp
            </a>
          )}
          <PrintSheet />
        </div>
      </div>

      <div className="lt-panel-out">
        {sent && <p className="lt-note lt-ok">Sent for approval. The approvers have a note on their phones.</p>}

        <ol className="lt-steps">
          <li data-done="1">
            <b>Made</b> by {l.made_by_name ?? "the office"}, {showWhen(l.made_at)}
          </li>
          <li data-done={l.status === "approved" || l.status === "signed" ? "1" : undefined} data-no={l.status === "declined" ? "1" : undefined}>
            <b>Approval</b> ({approvals.filter((m) => m.vote === "yes").length} of {l.need_yes} needed)
            <ul>
              {l.approvers.map((a) => {
                const m = approvals.find((x) => x.user_id === a);
                return (
                  <li key={a}>
                    {nameOf(a)}:{" "}
                    {m ? (m.vote === "yes" ? `approved, ${showWhen(m.at)}` : `did not approve, ${showWhen(m.at)}: “${m.note}”`) : l.status === "waiting" ? "waiting" : "not needed"}
                  </li>
                );
              })}
            </ul>
          </li>
          <li data-done={l.status === "signed" ? "1" : undefined}>
            <b>Signatures</b> ({signs.length} of {l.need_signs} needed)
            <ul>
              {l.signers.map((s) => {
                const m = signs.find((x) => x.user_id === s.user_id);
                return (
                  <li key={s.user_id}>
                    {nameOf(s.user_id)}: {m ? `e-signed, ${showWhen(m.at)}` : l.status === "approved" ? "waiting" : l.status === "signed" ? "not needed" : "after approval"}
                  </li>
                );
              })}
            </ul>
          </li>
          <li data-done={l.status === "signed" ? "1" : undefined}>
            <b>E-stamp</b> {l.status === "signed" ? `on, ${showWhen(l.signed_at)}` : "goes on once it is signed"}
          </li>
        </ol>

        {approvals.some((m) => m.user_id === u.id) && (
          <p className="lt-note lt-ok">You {approvals.find((m) => m.user_id === u.id)!.vote === "yes" ? "approved" : "did not approve"} this letter, {showWhen(approvals.find((m) => m.user_id === u.id)!.at)}.</p>
        )}
        {signs.some((m) => m.user_id === u.id) && (
          <p className="lt-note lt-ok">You e-signed this letter, {showWhen(signs.find((m) => m.user_id === u.id)!.at)}.</p>
        )}
        {toApprove && (
          <div className="lt-act">
            <h2>Your approval</h2>
            <p>Read the letter below. Approve it, or say no with the reason.</p>
            <ErpForm action={approveLetterAction.bind(null, l.id)}>
              <Field label="Reason (only if you say no)" name="note" wide>
                <input name="note" maxLength={300} />
              </Field>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <Submit name="vote" value="yes" busy="Saving…">
                  Approve
                </Submit>
                <Submit quiet name="vote" value="no" busy="Saving…">
                  Do not approve
                </Submit>
              </div>
            </ErpForm>
          </div>
        )}

        {toSign && (
          <div className={`lt-act ${d.signBox}`} id="sign">
            <h2>
              Your signature is needed <small>Sign here · Yahan sign karein</small>
            </h2>
            {iHaveSig ? (
              <ErpForm action={signLetterAction.bind(null, l.id)} confirm={`Put your signature on ${l.no}?`}>
                <p style={{ margin: 0 }}>
                  Read the letter below. Your saved signature goes in the yellow box on it, with today&apos;s date and time.
                </p>
                <span className={d.signBtn}>
                  <Submit busy="Signing…">Sign this letter</Submit>
                </span>
              </ErpForm>
            ) : (
              <>
                <p>You have not given your signature yet. Draw it here, or upload a photo of it signed on paper; then the Sign button comes.</p>
                <SignaturePad save={saveSignatureOnLetter.bind(null, l.id)} />
              </>
            )}
          </div>
        )}

        {mine && (
          <ErpForm action={withdrawLetterAction.bind(null, l.id)} confirm="Take this letter back? The approvers and signatories will not see it waiting any more.">
            <Submit quiet busy="…">
              Take this letter back
            </Submit>
          </ErpForm>
        )}
      </div>

      <div className="min-paper-out">
        <div className="min-paper">
          <Sheet l={l} accountNo={accountNo} nameOf={nameOf} postOf={postOf} signHereFor={toSign ? u.id : null} />
        </div>
      </div>
    </div>
  );
}
